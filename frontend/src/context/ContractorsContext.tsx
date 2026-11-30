import { createContext, ReactNode, useMemo, useReducer } from 'react';
import { ContractorType } from '../services/contractors-service';

type ContractorsStateType = {
  contractors: ContractorType[];
};

// Every action the reducer understands. TypeScript checks the payload
// of each one, so a typo in `type` or a wrong payload does not compile.
export type ContractorsAction =
  | { type: 'SET_CONTRACTORS'; payload: ContractorType[] }
  | { type: 'CREATE_CONTRACTOR'; payload: ContractorType }
  | { type: 'UPDATE_CONTRACTOR'; payload: ContractorType }
  | { type: 'DELETE_CONTRACTOR'; payload: { id: string } };

type ContractorsContextType = ContractorsStateType & {
  dispatch: React.Dispatch<ContractorsAction>;
};

export const ContractorsContext = createContext<
  ContractorsContextType | undefined
>(undefined);

// Same order as the server: by name, Polish alphabet.
const byName = (a: ContractorType, b: ContractorType) =>
  a.name.localeCompare(b.name, 'pl');

export const contractorsReducer = (
  state: ContractorsStateType,
  action: ContractorsAction
): ContractorsStateType => {
  switch (action.type) {
    case 'SET_CONTRACTORS':
      return { contractors: action.payload };
    case 'CREATE_CONTRACTOR':
      return {
        contractors: [...state.contractors, action.payload].sort(byName),
      };
    case 'UPDATE_CONTRACTOR':
      return {
        contractors: state.contractors
          .map((contractor) =>
            contractor._id === action.payload._id ? action.payload : contractor
          )
          .sort(byName),
      };
    case 'DELETE_CONTRACTOR':
      return {
        contractors: state.contractors.filter(
          (contractor) => contractor._id !== action.payload.id
        ),
      };
    default:
      return state;
  }
};

export function ContractorsContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(contractorsReducer, {
    contractors: [],
  });
  const contextValue = useMemo(
    () => ({ ...state, dispatch }),
    [state, dispatch]
  );

  return (
    <ContractorsContext.Provider value={contextValue}>
      {children}
    </ContractorsContext.Provider>
  );
}
