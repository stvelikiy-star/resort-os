import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import '../src/i18n';
import { WaiterOperations } from '../src/components/WaiterOperations';
import { ApiError } from '../src/api/types';
import { errorForStatus } from '../src/api/http';
import type { createLiveModules, DiningFloor } from '../src/api/liveModules';
import { ThemeProvider } from '../src/theme/ThemeProvider';
jest.mock('../src/state/session', () => ({useSession: () => ({locale:'en', hotel:{id:'hotel-a'}, user:{id:'waiter-a',role:'WAITER'}})}));
jest.mock('../src/lib/durableDiningWrites',()=>({
 readPendingDiningWrite: jest.fn(async()=>null), beginPendingDiningWrite: jest.fn(async()=>{}),
 clearPendingDiningWrite: jest.fn(async()=>{}),
}));
test('refreshes the open waiter menu after a stopped dish rejects an order', async () => {
 const item = {id:'dish',name_en:'Soup',price_kgs:100};
 const other = {id:'other',name_en:'Salad',price_kgs:80};
 const waiterMenu=jest.fn().mockResolvedValueOnce([item,other]).mockResolvedValue([other]);
 const conflict = errorForStatus(409);
 const createDiningTableOrder = jest.fn()
  .mockRejectedValueOnce(new ApiError(conflict.code, conflict.message))
  .mockResolvedValueOnce(undefined);
 const live={waiterMenu,createDiningTableOrder} as unknown as ReturnType<typeof createLiveModules>;
 const tables=[{id:'table',code:'T1',status:'FREE'}] as DiningFloor['tables'];
 const view=await render(<ThemeProvider initial="light"><WaiterOperations live={live} tables={tables} reload={async()=>{}}/></ThemeProvider>);
 await fireEvent.press(view.getByText('New order'));
 await fireEvent.press(view.getByText('T1'));
 await fireEvent.changeText(await view.findByLabelText('Soup · 100 KGS'),'1');
 await fireEvent.changeText(view.getByLabelText('Salad · 80 KGS'),'2');
 await fireEvent.press(view.getByRole('button',{name:'Confirm this action?'}));
 await view.findByText('The order was rejected. Check dish availability before submitting again.');
 await waitFor(()=>expect(view.queryByLabelText('Soup · 100 KGS')).toBeNull());
 expect(view.getByLabelText('Salad · 80 KGS')).toHaveProp('value','2');
 expect(waiterMenu).toHaveBeenCalledTimes(2);
 expect(createDiningTableOrder).toHaveBeenCalledTimes(1);
 expect(createDiningTableOrder).toHaveBeenNthCalledWith(1,'table',[
  {menu_item_id:'dish',quantity:1},{menu_item_id:'other',quantity:2},
 ]);
 await fireEvent.press(view.getByRole('button',{name:'Confirm this action?'}));
 await waitFor(()=>expect(view.getByLabelText('Salad · 80 KGS')).toHaveProp('value',''));
 expect(createDiningTableOrder).toHaveBeenCalledTimes(2);
 expect(createDiningTableOrder).toHaveBeenNthCalledWith(2,'table',[{menu_item_id:'other',quantity:2}]);
 expect(view.getByRole('button',{name:'Confirm this action?'})).toBeDisabled();
});
