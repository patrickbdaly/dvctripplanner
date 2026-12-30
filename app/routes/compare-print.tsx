import { CompareTable } from '../components/CompareTable';
import { PrintPage } from '../components/PrintPage';
import { pageMeta } from '../lib/meta';

export const meta = () =>
  pageMeta(
    '/itinerary/compare/print',
    'Itinerary :: Compare',
    'Printable view of your saved plans to visualize different possibilities for using points based on changing your vacation dates or the DVC resort you want to stay at.',
  );

export default function ComparePrintPage() {
  return (
    <PrintPage title="DVC Trip Comparison" back="/itinerary/compare">
      <CompareTable />
    </PrintPage>
  );
}
