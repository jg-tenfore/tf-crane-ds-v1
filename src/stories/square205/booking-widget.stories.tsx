import type { Meta, StoryObj } from "@storybook/react-vite";
import { CORAL_CANYON, MEMPHIS, RIDGES } from "@/data/square205";
import { BookingOverlayDemo, BookingWidget } from "@/screens/square205/club-site";
import coralSite from "@/screens/square205/images/live/coral-site.webp";
import memphisSite from "@/screens/square205/images/live/memphis-site.webp";
import ridgesSite from "@/screens/square205/images/live/ridges-site.webp";

/**
 * Option B, for clubs that keep the website they have: one line of code puts live tee times on any page.
 *
 * ```html
 * <script src="https://book.tenfore.golf/widget.js" data-club="coral-canyon" async></script>
 * ```
 *
 * The widget takes the club's colour and logo from Buck. Picking a time opens checkout on the club's
 * booking address, signed in to the same account as the app.
 *
 * Shapes to compare:
 * - **Card** (400px): a sidebar or a column on a club page.
 * - **Wide A · Week strip**: fields in a row, the week, one long row of times.
 * - **Wide B · Calendar open**: the month on the left, that day's times on the right.
 * - **Wide C · One bar**: Guests, Date and Time in one bar, times grouped by time of day.
 * - **Overlay**: one button on the club's page opens the widget as a dialog. The pictures behind it are
 *   the clubs' websites as they were on Dec 30, 2026.
 */
const meta: Meta = {
    title: "Square205/Booking widget",
    parameters: { layout: "centered" },
};
export default meta;
type Story = StoryObj;

export const CoralCanyonCard: Story = { name: "Card · Coral Canyon", render: () => <BookingWidget club={CORAL_CANYON} /> };
export const RidgesCard: Story = { name: "Card · The Ridges", render: () => <BookingWidget club={RIDGES} /> };
export const MemphisCard: Story = { name: "Card · Memphis (course picker)", render: () => <BookingWidget club={MEMPHIS} /> };
export const CoralCanyonBar: Story = { name: "Wide A · Week strip", render: () => <BookingWidget club={CORAL_CANYON} layout="bar" /> };
export const WideCalendar: Story = { name: "Wide B · Calendar open", render: () => <BookingWidget club={CORAL_CANYON} layout="split" /> };
export const WideCalendarMemphis: Story = { name: "Wide B · Memphis (course picker)", render: () => <BookingWidget club={MEMPHIS} layout="split" /> };
export const WideFilter: Story = { name: "Wide C · One bar, grouped times", render: () => <BookingWidget club={RIDGES} layout="filter" /> };
export const WideFilterMemphis: Story = { name: "Wide C · Memphis (course picker)", render: () => <BookingWidget club={MEMPHIS} layout="filter" /> };

/** The last three policies each club already publishes, as the overlay's "Need to know". */
const note = (club: typeof CORAL_CANYON) => `${club.visit.policies.slice(-3).join(". ")}.`;

export const OverlayCoral: Story = { name: "Overlay · Coral Canyon", render: () => <BookingOverlayDemo club={CORAL_CANYON} backdrop={coralSite} note={note(CORAL_CANYON)} /> };
export const OverlayRidges: Story = { name: "Overlay · The Ridges", render: () => <BookingOverlayDemo club={RIDGES} backdrop={ridgesSite} note={note(RIDGES)} /> };
export const OverlayMemphis: Story = { name: "Overlay · Memphis (course picker)", render: () => <BookingOverlayDemo club={MEMPHIS} backdrop={memphisSite} note={note(MEMPHIS)} /> };
export const OverlayClosed: Story = { name: "Overlay · Closed (the button on the page)", render: () => <BookingOverlayDemo club={CORAL_CANYON} backdrop={coralSite} note={note(CORAL_CANYON)} defaultOpen={false} /> };
