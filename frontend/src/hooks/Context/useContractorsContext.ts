import { useContext } from 'react';
import { ContractorsContext } from '../../context/ContractorsContext';

const useContractorsContext = () => {
  const context = useContext(ContractorsContext);

  if (!context) {
    throw Error(
      'useContractorsContext must be used inside ContractorsContextProvider'
    );
  }

  return context;
};

export default useContractorsContext;
