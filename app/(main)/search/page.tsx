import { CalendarDays, Search, UserRound } from "lucide-react";
import { PageHeading } from "@/components/common/page-heading";
import { DateCard } from "@/components/dates/date-card";
import { Card } from "@/components/ui/card";
import { getDatePlans, searchProfile } from "@/lib/data";
import { SearchProfileResult } from "@/components/search/search-profile-result";

export const metadata = { title: "Tìm kiếm" };

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi-VN");
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = (await searchParams).q?.trim() ?? "";
  const normalizedQuery = normalize(query);
  const [dates, searchedProfile] = await Promise.all([getDatePlans(), normalizedQuery ? searchProfile(query) : Promise.resolve(undefined)]);

  const matchingDates = normalizedQuery
    ? dates.filter((date) => normalize([
        date.title,
        date.description,
        ...date.activities.flatMap((activity) => [activity.title, activity.location]),
        ...date.participants.flatMap((participant) => [participant.fullName, participant.username]),
      ].filter(Boolean).join(" ")).includes(normalizedQuery))
    : [];

  const matchingFriends = searchedProfile ? [searchedProfile] : [];

  const hasResults = matchingDates.length > 0 || matchingFriends.length > 0;

  return (
    <div className="animate-float-in">
      <PageHeading
        eyebrow="Tìm kiếm"
        title={query ? `Kết quả cho “${query}”` : "Bạn muốn tìm gì?"}
        description={query ? `Tìm thấy ${matchingDates.length} cuộc hẹn và ${matchingFriends.length} bạn bè phù hợp.` : "Nhập từ khóa vào thanh tìm kiếm ở đầu trang để bắt đầu."}
      />

      {!hasResults && query && (
        <Card className="flex flex-col items-center justify-center p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-[#ff61bf]/10 text-[#ff8bce]"><Search className="size-5" /></span>
          <h2 className="mt-4 font-bold">Chưa tìm thấy kết quả</h2>
          <p className="mt-1 text-sm text-[#8f88a8]">Thử một tên cuộc hẹn, tên bạn bè hoặc username khác nhé.</p>
        </Card>
      )}

      {matchingFriends.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 font-bold"><UserRound className="size-5 text-[#ff8bce]" /> Bạn bè</h2>
          <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
            {matchingFriends.map((friend) => (
              <SearchProfileResult key={friend.id} profile={friend} />
            ))}
          </div>
        </section>
      )}

      {matchingDates.length > 0 && (
        <section>
          <h2 className="mb-4 flex items-center gap-2 font-bold"><CalendarDays className="size-5 text-[#ff8bce]" /> Cuộc hẹn</h2>
          <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
            {matchingDates.map((date) => <DateCard key={date.id} plan={date} />)}
          </div>
        </section>
      )}
    </div>
  );
}
