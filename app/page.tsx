import Link from "next/link";
import GradientOrb from "../components/GradientOrb";
import ScrollReveal from "../components/ScrollReveal";
import { TOPIC_GROUPS } from "../lib/topic-groups";
import { stripEmoji } from "../lib/topic-label";

/**
 * Độ trễ hiện so le cho thẻ trong grid. Chặn trần ở index 5 — trang có thể
 * có nhiều thẻ, không chặn thì thẻ cuối phải đợi vài giây mới hiện, người
 * dùng tưởng trang lỗi.
 */
function staggerDelay(index: number): number {
  return Math.min(index, 5) * 70;
}

/** Hover 3 tín hiệu đồng thời: nâng nhẹ + viền đậm lên + bóng nở ra. */
const CARD_HOVER =
  "transition-all duration-300 ease-out hover:-translate-y-[3px] hover:border-hairline-strong hover:shadow-soft-lifted";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Kể về bạn",
    body: "Tuổi, tỉnh/thành (tùy chọn) và vài dòng về hoàn cảnh của bạn. Không cần tạo tài khoản.",
  },
  {
    step: "02",
    title: "Op4U tìm thật",
    body: "Không dùng dữ liệu dựng sẵn. Op4U tìm trực tiếp trên Google ngay lúc bạn hỏi, ưu tiên nguồn tại Việt Nam.",
  },
  {
    step: "03",
    title: "Nhận cơ hội kèm bằng chứng",
    body: "Mỗi kết quả đều dẫn link nguồn thật để bạn tự kiểm chứng trước khi nộp hồ sơ.",
  },
];

const TOPIC_DESCRIPTIONS: Record<string, string> = {
  scholarship: "Học bổng trong nước và các suất dành riêng cho công dân Việt Nam trong chương trình quốc tế.",
  career: "Việc làm, thực tập tại Việt Nam hoặc chương trình quốc tế có tuyển người Việt.",
  startup: "Quỹ đầu tư, chương trình hỗ trợ khởi nghiệp tại Việt Nam theo từng tỉnh/thành.",
  exchange: "Chương trình trao đổi, đào tạo lãnh đạo trẻ dành cho công dân Việt Nam.",
  "finance-policy": "Chính sách hỗ trợ tài chính, phúc lợi trong nước theo từng tỉnh/thành.",
  "free-course": "Khóa học, chứng chỉ miễn phí bằng tiếng Việt hoặc do tổ chức tại Việt Nam cung cấp.",
};

const TRUST_PRINCIPLES = [
  {
    title: "Không nguồn, không hiển thị",
    body: "Cơ hội nào không tìm được nguồn thật, Op4U ẩn đi. Không bao giờ bịa thông tin.",
  },
  {
    title: "Nói thẳng, không hứa hão",
    body: "Op4U không bao giờ khẳng định bạn “chắc chắn đủ điều kiện” — luôn nhắc bạn tự kiểm tra lại tại nguồn gốc.",
  },
  {
    title: "Không thu thập dữ liệu cá nhân",
    body: "Không tài khoản, không CCCD, không lưu trữ lâu dài. Tôn trọng quyền riêng tư của bạn theo Luật Bảo vệ dữ liệu cá nhân 2026.",
  },
];

export default function LandingPage() {
  return (
    <main className="bg-canvas">
      {/* Hero */}
      <section className="relative isolate overflow-hidden px-lg pb-section pt-section sm:px-xl scroll-smooth">
        {/*
          Orb hero là điểm nhấn màu chính của cả trang nên đậm hơn hẳn orb
          thân trang: blur nhẹ hơn (40px thay vì 64px) để màu đặc lại, và
          kéo vào trong khung — bản trước đặt -10%/-15% khiến lõi đậm nhất
          của orb nằm ngoài màn hình, người dùng chỉ thấy phần đuôi đã tan.
        */}
        <GradientOrb
          tone="mint"
          drift="a"
          blurClassName="blur-2xl"
          opacityClassName="opacity-80"
          className="left-[-5%] top-[-12%] h-[520px] w-[520px]"
        />
        <GradientOrb
          tone="lavender"
          drift="b"
          blurClassName="blur-2xl"
          opacityClassName="opacity-70"
          className="right-[-8%] top-[6%] h-[460px] w-[460px]"
        />

        <div className="animate-fade-up relative mx-auto flex max-w-[760px] flex-col items-center text-center">
          <span className="mb-base rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink">
            ƯU TIÊN CƠ HỘI TẠI VIỆT NAM
          </span>

          <h1 className="font-display text-display-lg text-ink sm:text-display-xl md:text-display-mega">
            Op4U - Opportunities for You
            <span className="mt-xs block text-display-sm italic text-muted sm:text-display-md">
              "Cơ hội đang chờ bạn"
            </span>
          </h1>

          <p className="mt-base max-w-[560px] font-sans text-body-md text-body">
            Kể hoàn cảnh của bạn. Op4U tìm thật trên mạng những học bổng, việc làm, cơ hội khởi nghiệp phù hợp —
            ưu tiên tại Việt Nam, kèm nguồn dẫn chứng để bạn tự kiểm tra.
          </p>

          <div className="mt-xl flex flex-wrap items-center justify-center gap-sm">
            <Link
              href="/search"
              className="flex h-10 items-center rounded-pill bg-primary px-lg font-sans text-button text-on-primary transition-all duration-200 hover:bg-primary-active active:scale-[0.98]"
            >
              Tìm cơ hội ngay
            </Link>
            <a
              href="#how-it-works"
              className="flex h-10 items-center rounded-pill border border-hairline-strong px-lg font-sans text-button text-ink transition-all duration-200 hover:bg-surface-strong active:scale-[0.98]"
            >
              Xem cách hoạt động
            </a>
          </div>
        </div>
      </section>

      {/* Vấn đề */}
      <section className="bg-canvas-soft px-lg py-section sm:px-xl">
        <ScrollReveal className="mx-auto max-w-[760px] text-center">
          <p className="font-display text-display-sm text-ink sm:text-display-md">
            Cơ hội thì nhiều. Nhưng "cơ hội nào dành cho tôi?" thì không ai trả lời.
          </p>
          <p className="mt-base font-sans text-body-md text-muted">
            Bạn không thiếu thông tin — bạn thiếu một câu trả lời rõ ràng cho chính hoàn cảnh của mình: mình có
            phù hợp không, và vì sao.
          </p>
        </ScrollReveal>
      </section>

      {/* Cách hoạt động */}
      <section
        id="how-it-works"
        className="relative isolate scroll-mt-16 overflow-hidden px-lg py-section sm:px-xl"
      >
        <GradientOrb
          tone="peach"
          drift="c"
          className="right-[-12%] top-[10%] h-[440px] w-[440px]"
        />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-xl">
          <ScrollReveal>
            <h2 className="text-center font-display text-display-md text-ink">Cách hoạt động</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 gap-base sm:grid-cols-3">
            {HOW_IT_WORKS.map((item, index) => (
              <ScrollReveal key={item.step} delay={staggerDelay(index)}>
                <div className={`h-full rounded-xl border border-hairline bg-surface-card p-lg ${CARD_HOVER}`}>
                  <span className="font-sans text-caption-uppercase text-muted">{item.step}</span>
                  <h3 className="mt-sm font-sans text-title-md text-ink">{item.title}</h3>
                  <p className="mt-xs font-sans text-body-md text-body">{item.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6 nhóm chủ đề */}
      <section className="relative isolate overflow-hidden bg-canvas-soft px-lg py-section sm:px-xl">
        <GradientOrb tone="sky" drift="a" className="left-[-14%] top-[18%] h-[480px] w-[480px]" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-xl">
          <ScrollReveal>
            <h2 className="text-center font-display text-display-md text-ink">6 nhóm cơ hội Op4U tìm giúp bạn</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 gap-base sm:grid-cols-2 lg:grid-cols-3">
            {TOPIC_GROUPS.map((group, index) => (
              <ScrollReveal key={group.id} delay={staggerDelay(index)}>
                <div className={`h-full rounded-xl border border-hairline bg-surface-card p-lg ${CARD_HOVER}`}>
                  <h3 className="font-sans text-title-md text-ink">{stripEmoji(group.label)}</h3>
                  <p className="mt-xs font-sans text-body-md text-body">{TOPIC_DESCRIPTIONS[group.id]}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Vì sao tin tưởng */}
      <section className="relative isolate overflow-hidden px-lg py-section sm:px-xl">
        <GradientOrb tone="lavender" drift="b" className="right-[-10%] top-[5%] h-[420px] w-[420px]" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-xl">
          <ScrollReveal>
            <h2 className="text-center font-display text-display-md text-ink">Vì sao tin tưởng Op4U</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 gap-base sm:grid-cols-3">
            {TRUST_PRINCIPLES.map((item, index) => (
              <ScrollReveal key={item.title} delay={staggerDelay(index)}>
                <div className="flex flex-col gap-xs">
                  <h3 className="font-sans text-title-md text-ink">{item.title}</h3>
                  <p className="font-sans text-body-md text-body">{item.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="relative isolate overflow-hidden px-lg py-section text-center sm:px-xl">
        {/*
          Căn giữa bằng `inset-0 m-auto`, KHÔNG dùng -translate-x-1/2: animation
          drift ghi đè toàn bộ thuộc tính `transform`, nên mọi orb có drift đều
          không được dùng transform để định vị — nếu dùng, orb sẽ nhảy lệch chỗ
          ngay khi animation bắt đầu chạy.
        */}
        <GradientOrb tone="rose" drift="c" className="inset-0 m-auto h-[420px] w-[420px]" />
        <ScrollReveal className="relative">
          <h2 className="font-display text-display-lg text-ink">Sẵn sàng tìm cơ hội của bạn?</h2>
          <Link
            href="/search"
            className="mt-base inline-flex h-10 items-center rounded-pill bg-primary px-lg font-sans text-button text-on-primary transition-all duration-200 hover:bg-primary-active active:scale-[0.98]"
          >
            Tìm cơ hội ngay
          </Link>
        </ScrollReveal>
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
