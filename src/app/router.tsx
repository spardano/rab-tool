import { createHashRouter } from 'react-router-dom';
import { HomePage } from '@/pages/HomePage';
import { NewProjectPage } from '@/pages/NewProjectPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { WorkspacePage } from '@/pages/WorkspacePage';

export const router = createHashRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/new',
    element: <NewProjectPage />,
  },
  {
    path: '/project/:id',
    element: <WorkspacePage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
