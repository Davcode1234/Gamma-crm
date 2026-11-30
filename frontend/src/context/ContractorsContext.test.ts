import { contractorsReducer } from './ContractorsContext';
import { ContractorType } from '../services/contractors-service';

const contractor = (id: string, name: string): ContractorType => ({
  _id: id,
  name,
  categories: [],
  contactPersons: [],
  createdAt: '2026-11-30T10:00:00.000Z',
  updatedAt: '2026-11-30T10:00:00.000Z',
});

const names = (state) => state.contractors.map((c) => c.name);

describe('contractorsReducer', () => {
  const start = {
    contractors: [
      contractor('1', 'Drukarnia Y'),
      contractor('2', 'Szwalnia Z'),
    ],
  };

  it('replaces the list on SET_CONTRACTORS', () => {
    const state = contractorsReducer(start, {
      type: 'SET_CONTRACTORS',
      payload: [contractor('3', 'Gadżety A')],
    });

    expect(names(state)).toEqual(['Gadżety A']);
  });

  it('adds a new contractor in alphabetical order, Polish letters included', () => {
    const state = contractorsReducer(start, {
      type: 'CREATE_CONTRACTOR',
      payload: contractor('3', 'Śruby X'),
    });

    expect(names(state)).toEqual(['Drukarnia Y', 'Szwalnia Z', 'Śruby X']);
  });

  it('replaces the edited contractor and keeps the order', () => {
    const state = contractorsReducer(start, {
      type: 'UPDATE_CONTRACTOR',
      payload: contractor('1', 'Zakład B'),
    });

    expect(names(state)).toEqual(['Szwalnia Z', 'Zakład B']);
  });

  it('removes a contractor on DELETE_CONTRACTOR', () => {
    const state = contractorsReducer(start, {
      type: 'DELETE_CONTRACTOR',
      payload: { id: '1' },
    });

    expect(names(state)).toEqual(['Szwalnia Z']);
  });

  it('does not change the previous state', () => {
    contractorsReducer(start, {
      type: 'DELETE_CONTRACTOR',
      payload: { id: '1' },
    });

    expect(names(start)).toEqual(['Drukarnia Y', 'Szwalnia Z']);
  });
});
