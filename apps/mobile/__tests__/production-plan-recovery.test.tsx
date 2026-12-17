import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { createLiveModules, KitchenProductionInput } from '../src/api/liveModules';
import { KitchenProductionPlanner } from '../src/components/KitchenProductionPlanner';
import { ThemeProvider } from '../src/theme/ThemeProvider';

const mockStore = new Map<string, string>();
jest.mock('../src/lib/storage', () => ({
  getDurableItem: async (key: string) => mockStore.get(key) ?? null,
  setDurableItem: async (key: string, value: string) => { mockStore.set(key, value); },
  removeDurableItem: async (key: string) => { mockStore.delete(key); },
}));
jest.mock('../src/state/session', () => ({
  useSession: () => ({ locale: 'en', user: { id: 'cook', role: 'COOK' }, hotel: { id: 'hotel-a' } }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const operation = '99999999-9999-4999-8999-999999999999';
const journalKey = 'marina.dining.pending.hotel-a.cook';

test.each(['confirmed', 'unconfirmed', 'normal'] as const)(
  'handles %s production acknowledgement without another write',
  async scenario => {
    mockStore.clear();
    let committed: KitchenProductionInput | undefined;
    const save = jest.fn(async (input: KitchenProductionInput, id: string) => {
      committed = input;
      expect(id).toBe(operation);
      expect(mockStore.get(journalKey)).toContain(operation);
      if (scenario !== 'normal') throw new Error('response lost');
    });
    const confirm = jest.fn(async (id: string, input: KitchenProductionInput) =>
      scenario === 'confirmed' && id === operation && JSON.stringify(input) === JSON.stringify(committed));
    const live = {
      kitchenProductionTargets: async () => ({ new_operation_id: operation }),
      saveKitchenProductionTarget: save,
      confirmKitchenProductionTarget: confirm,
    } as unknown as ReturnType<typeof createLiveModules>;
    const view = await render(<ThemeProvider initial="light">
      <KitchenProductionPlanner live={live} menu={[{ id: 'dish', code: 'SOUP', name_en: 'Soup', name_ru: 'Soup', name_kg: 'Soup', name_kz: 'Soup', category: 'MAIN', recipe: null }]}
        targets={{ from_date: '2026-12-12', through_date: '2026-12-18', items: [] }}
        reload={async () => {}} reloadMenu={async () => {}} readOnly={false}/>
    </ThemeProvider>);
    await fireEvent.press(view.getByText('Soup'));
    await fireEvent.changeText(view.getByLabelText('Planned portions'), '12');
    await waitFor(() => expect(view.getByText('Save plan')).toBeEnabled());
    await fireEvent.press(view.getByText('Save plan'));
    if (scenario !== 'normal') {
      const button = await view.findByText('Check saved plan');
      expect(view.getByText('Save plan')).toBeDisabled();
      await fireEvent.press(button);
      await waitFor(() => expect(confirm).toHaveBeenCalledWith(operation, committed));
    }
    await waitFor(() => {
      if (scenario === 'unconfirmed') {
        expect(view.getByText('Save plan')).toBeDisabled();
        expect(mockStore.has(journalKey)).toBe(true);
      } else {
        expect(view.getByText('Plan saved')).toBeTruthy();
        expect(mockStore.has(journalKey)).toBe(false);
      }
    });
    expect(save).toHaveBeenCalledTimes(1);
  },
);
