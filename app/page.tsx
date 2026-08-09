import Link from "next/link";
import GradientOrb from "../components/GradientOrb";
import { TOPIC_GROUPS } from "../lib/topic-groups";
import { stripEmoji } from "../lib/topic-label";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Kể về bạn",
    body: "Tuổi, tỉnh/thành (tùy chọn), và một đoạn mô tả tự do về hoàn cảnh của bạn.",
  },
  {
    step: "02",
    title: "AI tìm kiếm thật",
    body: "Không dữ liệu giả lập — AI tìm trực tiếp trên Google, ưu tiên nguồn tại Việt Nam.",
  },
  {
    step: "03",
    title: "Nhận cơ hội kèm nguồn thật",
    body: "Mỗi kết quả đều có link nguồn để bạn tự kiểm chứng trước khi nộp hồ sơ.",
  },
];

const TOPIC_DESCRIPTIONS: Record<string, string> = {
  scholarship: "Học bổng trong nước và các suất dành riêng cho công dân Việt Nam trong chương trình quốc tế.",
  career: "Việc làm, thực tập tại Việt Nam hoặc chương trình quốc tế có tuyển người Việt.",
  startup: "Quỹ đầu tư, chương trình hỗ trợ khởi nghiệp tại Việt Nam theo tỉnh/thành.",
  exchange: "Trao đổi thanh niên, chương trình lãnh đạo trẻ dành cho công dân Việt Nam.",
  "finance-policy": "Chính sách hỗ trợ tài chính, phúc lợi trong nước theo tỉnh/thành.",
  "free-course": "Khóa học, chứng chỉ miễn phí bằng tiếng Việt hoặc tổ chức tại Việt Nam.",
};

const TRUST_PRINCIPLES = [
  {
    title: "Citation Gate",
    body: "Không có nguồn thật, không hiển thị. Không bao giờ bịa thông tin.",
  },
  {
    title: "Ngôn ngữ có trách nhiệm",
    body: "Không bao giờ nói bạn “đủ điều kiện” — luôn khuyến khích bạn tự kiểm tra.",
  },
  {
    title: "Không thu thập dữ liệu cá nhân",
    body: "Không tài khoản, không CCCD, không lưu trữ lâu dài.",
  },
];

export default function LandingPage() {
  return (
    <main className="bg-canvas">
      {/* Hero */}
      <section className="relative isolate overflow-hidden px-lg pb-section pt-section sm:px-xl scroll-smooth">
        <GradientOrb tone="mint" className="left-[-10%] top-[-15%] h-[420px] w-[420px]" />
        <GradientOrb tone="lavender" className="right-[-15%] top-[10%] h-[360px] w-[360px]" />

        <div className="animate-fade-up relative mx-auto flex max-w-[760px] flex-col items-center text-center">
          <span className="mb-base rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink">
            ƯU TIÊN CƠ HỘI TẠI VIỆT NAM
          </span>

          <h1 className="font-display text-display-lg text-ink sm:text-display-xl md:text-display-mega">
            Op4U — Opportunities for You
          </h1>

          <p className="mt-base max-w-[560px] font-sans text-body-md text-body">
            Kể hoàn cảnh của bạn. AI tìm thật trên mạng. Bạn nhận được cơ hội — kèm nguồn dẫn chứng thật.
          </p>

          <div className="mt-xl flex flex-wrap items-center justify-center gap-sm">
            <Link
              href="/search"
              className="flex h-10 items-center rounded-pill bg-primary px-lg font-sans text-button text-on-primary transition-colors hover:bg-primary-active"
            >
              Tìm cơ hội ngay
            </Link>
            <a
              href="#how-it-works"
              className="flex h-10 items-center rounded-pill border border-hairline-strong px-lg font-sans text-button text-ink transition-colors hover:bg-surface-strong"
            >
              Xem cách hoạt động
            </a>
          </div>
        </div>
      </section>

      {/* Vấn đề */}
      <section className="bg-canvas-soft px-lg py-section sm:px-xl">
        <div className="mx-auto max-w-[760px] text-center">
          <p className="font-display text-display-sm text-ink sm:text-display-md">
            Mỗi năm có hàng trăm cơ hội học bổng, việc làm, khởi nghiệp — nhưng người trẻ Việt Nam không biết
            bắt đầu tìm từ đâu.
          </p>
          <p className="mt-base font-sans text-body-md text-muted">
            Thông tin phân tán, không tự đánh giá được mình có phù hợp hay không.
          </p>
        </div>
      </section>

      {/* Cách hoạt động */}
      <section id="how-it-works" className="scroll-mt-16 px-lg py-section sm:px-xl">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-xl">
          <h2 className="text-center font-display text-display-md text-ink">Cách hoạt động</h2>
          <div className="grid grid-cols-1 gap-base sm:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="rounded-xl border border-hairline bg-surface-card p-lg">
                <span className="font-sans text-caption-uppercase text-muted">{item.step}</span>
                <h3 className="mt-sm font-sans text-title-md text-ink">{item.title}</h3>
                <p className="mt-xs font-sans text-body-md text-body">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 nhóm chủ đề */}
      <section className="bg-canvas-soft px-lg py-section sm:px-xl">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-xl">
          <h2 className="text-center font-display text-display-md text-ink">6 nhóm cơ hội</h2>
          <div className="grid grid-cols-1 gap-base sm:grid-cols-2 lg:grid-cols-3">
            {TOPIC_GROUPS.map((group) => (
              <div key={group.id} className="rounded-xl border border-hairline bg-surface-card p-lg">
                <h3 className="font-sans text-title-md text-ink">{stripEmoji(group.label)}</h3>
                <p className="mt-xs font-sans text-body-md text-body">{TOPIC_DESCRIPTIONS[group.id]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vì sao tin tưởng */}
      <section className="px-lg py-section sm:px-xl">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-xl">
          <h2 className="text-center font-display text-display-md text-ink">Vì sao tin tưởng Op4U</h2>
          <div className="grid grid-cols-1 gap-base sm:grid-cols-3">
            {TRUST_PRINCIPLES.map((item) => (
              <div key={item.title} className="flex flex-col gap-xs">
                <h3 className="font-sans text-title-md text-ink">{item.title}</h3>
                <p className="font-sans text-body-md text-body">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="px-lg py-section text-center sm:px-xl">
        <h2 className="font-display text-display-lg text-ink">Sẵn sàng tìm cơ hội của bạn?</h2>
        <Link
          href="/search"
          className="mt-base inline-flex h-10 items-center rounded-pill bg-primary px-lg font-sans text-button text-on-primary transition-colors hover:bg-primary-active"
        >
          Tìm cơ hội ngay
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline px-lg py-lg text-center sm:px-xl">
        <p className="font-sans text-body-sm text-body">
          Op4U · Opportunities for You — Dự án AI Riser Vietnam 2026
        </p>
      </footer>
    </main>
  );
}
