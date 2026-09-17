import React from 'react';
import { Provider } from 'react-redux';
import { store } from '@/Core/Redux/store';
import { CompanyScreenTemplate } from '@/UI/Screens/Company/templates';

export const App: React.FC = () => {
  return (
    <Provider store={store}>
      <CompanyScreenTemplate />
    </Provider>
  );
};

export default App;
