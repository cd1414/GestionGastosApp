import { useState } from 'react';
import { addSpaceMember, createSpace } from '../api';
import { useAppDispatch, useAppState } from '../state';

export function useSpaceManagement() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const [spaceName, setSpaceName] = useState('');
  const [spaceCurrency, setSpaceCurrency] = useState('USD');
  const [spaceType, setSpaceType] = useState<'PERSONAL' | 'GROUP'>('GROUP');
  const [memberEmail, setMemberEmail] = useState('');

  const handleCreateSpace = async () => {
    if (!spaceName.trim()) return;
    const response = await createSpace({
      name: spaceName,
      defaultCurrency: spaceCurrency,
      type: spaceType
    });
    const spaces = [...state.spaces, response.space];
    dispatch({ type: 'setSpaces', spaces });
    dispatch({ type: 'setActiveSpace', spaceId: response.space.id });
    setSpaceName('');
  };

  const handleAddMember = async () => {
    if (!memberEmail || !state.activeSpaceId) return;
    await addSpaceMember(state.activeSpaceId, memberEmail);
    setMemberEmail('');
  };

  return {
    spaceName,
    spaceCurrency,
    spaceType,
    memberEmail,
    setSpaceName,
    setSpaceCurrency,
    setSpaceType,
    setMemberEmail,
    handleCreateSpace,
    handleAddMember
  };
}
