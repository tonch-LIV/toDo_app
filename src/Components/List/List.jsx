import { useContext, useState } from 'react';
import { Pagination } from '@mantine/core';
import { SettingsContext } from '../../Context/Settings/SettingsContext';

export default function List({ items, onToggle }) {
  const { showCompleted, itemsPerPage } = useContext(SettingsContext);
  const [page, setPage] = useState(1);

  const visibleItems = items.filter(
    item => showCompleted || !item.complete
  );

  const totalPages = Math.max(
    1,
    Math.ceil(visibleItems.length / itemsPerPage)
  );

  // Keeps selected page valid when the task count decreases.
  if (page > totalPages) {
    setPage(totalPages);
  }

  const startIndex = (page - 1) * itemsPerPage;
  const pageItems = visibleItems.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <>
      {pageItems.map(item => (
        <div key={item.id}>
          <p>{item.text}</p>
          <p><small>Assigned to: {item.assignee}</small></p>
          <p><small>Difficulty: {item.difficulty}</small></p>
          <button
            type="button"
            onClick={() => onToggle(item.id)}
          >
            Complete: {item.complete.toString()}
          </button>
          <hr />
        </div>
      ))}
      {totalPages > 1 && (
        <Pagination
          total={totalPages}
          value={page}
          onChange={setPage}
          mt="md"
        />
      )}
    </>
  );
}