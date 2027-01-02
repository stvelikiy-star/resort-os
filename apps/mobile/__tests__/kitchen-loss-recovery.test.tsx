import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import '../src/i18n';
import { KitchenLosses } from '../src/components/KitchenLosses';
import type { createLiveModules, KitchenStockSnapshot } from '../src/api/liveModules';
import { ApiError } from '../src/api/types';
import { ThemeProvider } from '../src/theme/ThemeProvider';

const mockRecords = new Map<string, string>();
jest.mock('../src/lib/storage', () => ({
  getDurableItem: async (key: string) => mockRecords.get(key) ?? null,
  setDurableItem: async (key: string, value: string) => { mockRecords.set(key, value); },
  removeDurableItem: async (key: string) => { mockRecords.delete(key); },
}));
const mockSession = { user: { id: 'store', role: 'STORE_STAFF' }, hotel: { id: 'hotel.example' }, locale: 'en' };
jest.mock('../src/state/session', () => ({ useSession: () => mockSession }));

test('isolates an uncertain stock loss and lets the original operator continue after replay', async () => {
  const id = '11111111-1111-4111-8111-111111111111';
  const item = '22222222-2222-4222-8222-222222222222';
  const nextId = '33333333-3333-4333-8333-333333333333';
  const journalKey = 'marina.stock.loss.v1.hotel.example.store';
  const stock: KitchenStockSnapshot = {
    items: [{ id: item, name: 'Rice', balance: '6', unit: 'KG', is_sample: false, cost_per_unit_kgs: '2' }],
    inventory_deducted_only_on_explicit_consume: true, production_cost_kgs: '0', new_loss_movement_id: id,
  };
  const reportKitchenLoss = jest.fn()
    .mockImplementationOnce(async payload => {
      expect(JSON.parse(mockRecords.get(journalKey)!)).toEqual(payload);
      throw new ApiError('OFFLINE', 'Acknowledgement lost');
    })
    .mockResolvedValueOnce({ id, quantity: '1', cost_kgs: '2', already_processed: true, payment_created: false })
    .mockResolvedValueOnce({ id: nextId, quantity: '2', cost_kgs: '4', already_processed: false, payment_created: false });
  const live = { reportKitchenLoss, kitchenLosses: async () => [] } as unknown as ReturnType<typeof createLiveModules>;
  const reload = jest.fn(async () => {});
  const screen = (snapshot: KitchenStockSnapshot) => <ThemeProvider initial="light">
    <KitchenLosses live={live} stock={snapshot} reload={reload}/>
  </ThemeProvider>;
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    const view = await render(screen(stock));
    await fireEvent.press(await view.findByText('Rice · 6 KG'));
    await fireEvent.changeText(view.getByLabelText('Quantity'), '1');
    await fireEvent.changeText(view.getByLabelText('Write-off reason'), 'Spoiled stock');
    await fireEvent.press(view.getByTestId('kitchen-create-loss'));
    await alert.mock.lastCall?.[2]?.find(button => button.style !== 'cancel')?.onPress?.();
    await view.findByTestId('kitchen-retry-loss');
    await waitFor(() => expect(alert).toHaveBeenCalledWith('Waste & spoilage', 'Acknowledgement lost'));
    await view.unmount();

    const freshStock = { ...stock, new_loss_movement_id: nextId };
    const reopened = await render(screen(freshStock));
    await reopened.findByTestId('kitchen-retry-loss');
    mockSession.user.id = 'other-store';
    await reopened.rerender(screen(freshStock));
    await reopened.findByTestId('kitchen-create-loss');
    expect(reopened.queryByTestId('kitchen-retry-loss')).toBeNull();

    mockSession.user.id = 'store';
    mockSession.hotel.id = 'another.example';
    await reopened.rerender(screen(freshStock));
    await reopened.findByTestId('kitchen-create-loss');
    expect(reopened.queryByTestId('kitchen-retry-loss')).toBeNull();

    mockSession.hotel.id = 'hotel.example';
    await reopened.rerender(screen(freshStock));
    const retry = await reopened.findByTestId('kitchen-retry-loss');
    expect(JSON.parse(mockRecords.get(journalKey)!)).toEqual(reportKitchenLoss.mock.calls[0][0]);
    expect(reopened.queryByTestId('kitchen-create-loss')).toBeNull();
    expect(reportKitchenLoss).toHaveBeenCalledTimes(1);
    await fireEvent.press(retry);
    await waitFor(() => expect(reopened.queryByTestId('kitchen-retry-loss')).toBeNull());
    expect(reportKitchenLoss).toHaveBeenCalledTimes(2);
    expect(reportKitchenLoss.mock.calls[1][0]).toEqual(reportKitchenLoss.mock.calls[0][0]);
    expect(reportKitchenLoss.mock.calls[1][0].movement_id).toBe(id);
    expect(mockRecords.has(journalKey)).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    await fireEvent.press(await reopened.findByText('Rice · 6 KG'));
    await fireEvent.changeText(reopened.getByLabelText('Quantity'), '2');
    await fireEvent.changeText(reopened.getByLabelText('Write-off reason'), 'Second loss');
    await fireEvent.press(reopened.getByTestId('kitchen-create-loss'));
    await alert.mock.lastCall?.[2]?.find(button => button.style !== 'cancel')?.onPress?.();
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(2));
    expect(reportKitchenLoss).toHaveBeenCalledTimes(3);
    expect(reportKitchenLoss.mock.calls[2][0]).toMatchObject({ movement_id: nextId, quantity: '2' });
    expect(mockRecords.has(journalKey)).toBe(false);
  } finally {
    mockSession.user.id = 'store';
    mockSession.hotel.id = 'hotel.example';
    alert.mockRestore();
  }
});
