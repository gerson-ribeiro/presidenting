import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  background-color: #0f172a;
  border: 2px solid #334155;
  border-radius: 6px;
  padding: 14px;
  max-height: 400px;
  overflow-y: auto;
  font-family: 'Silkscreen', monospace;
`;

export const RoleItem = styled.div<{ $isCurrent: boolean; $isLocked: boolean; $isSelected: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 4px;
  border: 1px solid
    ${({ $isSelected, $isCurrent, $isLocked }) =>
      $isSelected
        ? '#facc15'
        : $isCurrent
        ? '#3b82f6'
        : $isLocked
        ? '#1e293b'
        : '#334155'};
  background-color: ${({ $isSelected, $isCurrent, $isLocked }) =>
    $isSelected
      ? 'rgba(250, 204, 21, 0.15)'
      : $isCurrent
      ? 'rgba(59, 130, 246, 0.15)'
      : $isLocked
      ? '#090d16'
      : '#1e293b'};
  opacity: ${({ $isLocked }) => ($isLocked ? 0.6 : 1)};
  cursor: ${({ $isLocked }) => ($isLocked ? 'not-allowed' : 'pointer')};
  transition: all 0.15s ease;

  &:hover {
    ${({ $isLocked }) =>
      !$isLocked &&
      `
      border-color: #facc15;
      background-color: rgba(250, 204, 21, 0.1);
    `}
  }
`;

export const RoleInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const RoleTitle = styled.span<{ $isCurrent: boolean }>`
  font-size: 11px;
  font-weight: bold;
  color: ${({ $isCurrent }) => ($isCurrent ? '#60a5fa' : '#f8fafc')};
`;

export const RoleMeta = styled.span`
  font-size: 9px;
  color: #94a3b8;
`;

export const RoleSalary = styled.span`
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #4ade80;
  font-weight: bold;
`;

export const LockBadge = styled.span`
  font-size: 9px;
  background-color: #ef4444;
  color: #ffffff;
  padding: 2px 6px;
  border-radius: 3px;
`;
