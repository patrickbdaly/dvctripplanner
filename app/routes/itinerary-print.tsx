import { Itinerary } from '../components/Itinerary';
import { PrintPage } from '../components/PrintPage';
import { pageMeta } from '../lib/meta';

export const meta = () =>
  pageMeta(
    '/itinerary/print',
    'Itinerary',
    'Printable view of your summarized itinerary of all your upcoming DVC trips, including dates, resorts and points used.',
  );

export default function ItineraryPrintPage() {
  return (
    <PrintPage title="Almost Home!" back="/itinerary">
      <Itinerary />
    </PrintPage>
  );
}
