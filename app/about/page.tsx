import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "최지율 · Backend Engineer",
  description:
    "Java·Spring 기반 백엔드 개발자 최지율의 포트폴리오. 데이터 정합성, 운영 안정성, DB 마이그레이션, 이벤트 기반 설계와 실제 서비스 운영 경험을 정리합니다.",
  alternates: { canonical: "/about/" },
};

type Highlight = { value: string; label: string; note: string };
type CaseStudy = {
  title: string;
  domain: string;
  highlight: string;
  problem: string;
  role: string;
  actions: string[];
  result: string;
  limit?: string;
  stack: string[];
  slug?: string;
};

const highlights: Highlight[] = [
  { value: "10,000건+", label: "일 평균 주문", note: "스마트 풀필먼트 운영 규모" },
  { value: "약 40~45%", label: "DB 비용 절감 추정", note: "기존 정가와 이후 RDS 청구 항목 비교" },
  { value: "외부 장애 격리", label: "시스템 안정성", note: "Circuit Breaker 기반 장애 격리·실패 재전송" },
  { value: "데이터 정합성", label: "데이터 신뢰성", note: "분산락·트랜잭션 경계·상태 전이 제어" },
];

const cases: CaseStudy[] = [
  {
    title: "레거시 DB 마이그레이션과 연결 관리",
    domain: "코너로지스 · Database / Infrastructure",
    highlight: "MySQL 5.1 → RDS 5.7 Multi-AZ",
    problem: "직접 관리하던 DB의 사용량 측정 근거가 부족했고, 서비스 확장·세션 누적으로 커넥션이 고갈됐습니다.",
    role: "DB 전환 설계·실행·검증, 동료의 ProxySQL 제안을 토대로 조사 및 구축",
    actions: [
      "CloudWatch로 업무 피크 시간대 사용량을 확인하고 사양과 버전 호환성을 판단했습니다.",
      "체크섬과 주요 기능 테스트를 진행하고 ProxySQL 전환 경로 및 Binlog 역반영 롤백 경로를 마련했습니다.",
      "서비스별 계정을 분리해 연결을 점유하는 서비스를 추적할 수 있도록 개선했습니다.",
    ],
    result: "기존 EC2 온디맨드 월 정가 약 $371과 이후 RDS 청구 항목 약 $205~211을 비교하면 약 40~45% 낮았습니다. 전환 후 실제 롤백은 필요하지 않았습니다.",
    limit: "비용은 동일 항목의 청구액 전후 비교가 아닌 추정치이며 RDS 청구 항목에는 다른 작업 비용도 일부 포함되어 있습니다. ProxySQL 단일 장애 지점과 장애 조치 검증은 후속 과제입니다.",
    stack: ["MySQL", "AWS RDS", "CloudWatch", "ProxySQL"],
    slug: "ec2-mysql-to-rds-with-proxysql",
  },
  {
    title: "외부 서버 장애 전파 차단과 실패 복구",
    domain: "Studio 3S Korea · Reliability / Integration",
    highlight: "Circuit Breaker 기반 호출 격리와 실패 재전송",
    problem: "외부 서버 장애로 비동기 스레드 풀이 고갈되면서 내부 서버의 처리 지연과 일부 기능 장애로 이어졌습니다.",
    role: "원인 분석, 서버별 타임아웃 및 Circuit Breaker 적용, 실패 데이터 재전송 경로 구축",
    actions: [
      "로그와 Thread Dump로 네트워크 응답 대기를 파악하고 Feign readTimeout 설정을 확인했습니다.",
      "서버별 응답 특성에 따라 readTimeout을 60초에서 3~15초로 조정하고 실패 임계치 도달 후 해당 서버로의 후속 호출을 Resilience4j로 제한했습니다.",
      "외부 호출 이력과 복구 후 실패 건을 재전송하는 경로를 마련했습니다.",
    ],
    result: "반복 실패하는 외부 호출을 줄이고 요청당 최대 응답 대기 설정을 단축했습니다. 실패 건을 별도로 복구할 수 있도록 구현했습니다.",
    limit: "타임아웃 설정 변경은 실측 응답 시간이나 장애율의 감소율과 구분합니다.",
    stack: ["Java", "OpenFeign", "Spring Async", "Resilience4j"],
    slug: "preventing-thread-blocking-with-circuitBreaker",
  },
  {
    title: "취소 후 완료 콜백의 상태 정합성",
    domain: "Studio 3S Korea · External Integration",
    highlight: "물리 작업 이력과 상위 요청 상태 분리",
    problem: "취소한 이송 요청에도 장비가 운반 중인 박스를 내려놓으면서 늦은 완료 콜백이 도착했습니다.",
    role: "현장 테스트, 장비사와 원인 및 수정 가능 여부 협의, 상태 전이 제어 구현",
    actions: [
      "장비의 실제 물리 동작 기록과 취소된 상위 작업 요청을 분리해 처리했습니다.",
      "취소 상태가 늦은 완료 이벤트로 덮이지 않도록 갱신 조건을 두고 중복 콜백을 방어했습니다.",
    ],
    result: "이미 취소된 요청에 후속 주문 작업이 실행되지 않도록 상태를 보호하면서 장비의 실제 작업 이력을 기록했습니다.",
    stack: ["Java", "Spring", "REST API", "상태 전이", "멱등 처리"],
  },
  {
    title: "분산 환경의 예약 슬롯 Lost Update 제어",
    domain: "코너로지스 · Concurrency / Transaction",
    highlight: "락 획득 → 트랜잭션 → 커밋 → 락 해제",
    problem: "한정 수량 예약에서 같은 슬롯을 동시에 수정하는 요청 때문에 예약 수량이 어긋났습니다.",
    role: "분산 락 설계, AOP 기반 공통화, 만료 상황 재현 및 다중 슬롯 보호",
    actions: [
      "시 단위의 슬롯 키를 정규화하고 비즈니스 트랜잭션 바깥에서 Redisson 락을 관리했습니다.",
      "고정 leaseTime이 작업 도중 만료되는 위험을 재현한 뒤 Watchdog 기반 갱신으로 변경했습니다.",
      "날짜 이동은 두 슬롯의 키를 정렬해 MultiLock으로 보호했습니다.",
    ],
    result: "동시 예약의 Lost Update를 제어하고 복수 슬롯 수정 시 락 획득·반환을 공통화했습니다.",
    limit: "락 갱신 실패나 네트워크 단절 상황까지 무조건 보장하는 것은 아닙니다.",
    stack: ["Java", "Redisson", "Spring AOP", "MySQL"],
    slug: "redisson-distributed-lock-multilock",
  },
  {
    title: "이벤트 기반 작업 이력·통계 처리",
    domain: "코너로지스 · Event-driven Architecture",
    highlight: "업무 API → Redis Streams → Worker",
    problem: "입고·피킹 같은 핵심 업무와 부가 이력·통계 처리가 같은 실행 흐름에 결합되어 있었습니다.",
    role: "이력 수집 AOP, 이벤트 전송, Worker 저장·집계와 실패 복구 구조 설계·구현",
    actions: [
      "업무 성공 시 AOP로 작업 정보를 수집하고 Redis Streams로 전달했습니다.",
      "DocumentDB에는 원본·실시간 통계를, MySQL에는 작업 참여·시간 구간을 저장했습니다.",
      "처리 완료 후 ACK, 미처리 메시지 회수 및 동일 레코드 중복 저장 방어를 적용하고 발행 실패 이력을 별도로 관리했습니다.",
    ],
    result: "핵심 업무와 이력 처리를 별도 경로로 분리했고 WMS 외 공정 시스템에도 재사용할 수 있는 공용 이력 구조를 마련했습니다.",
    limit: "업무 커밋과 이벤트 발행은 원자적이지 않습니다. 원본 저장 후 집계 전 장애 및 저장소 간 부분 실패 보장은 별도 보완이 필요한 범위입니다.",
    stack: ["Spring AOP", "Redis Streams", "AWS DocumentDB", "MySQL"],
    slug: "wms-worker-server-history-separation",
  },
  {
    title: "창고 공간 모델링과 상품 위치 시각화",
    domain: "코너로지스 · Domain Modeling / Product",
    highlight: "3,872개 셀 · 2,746개 행거 · 528개 랙",
    problem: "문자열 로케이션을 해석하기 어려운 신입 작업자와 CS 담당자가 상품 위치 및 이력을 확인하는 데 불편을 겪었습니다.",
    role: "현장 문제 파악, 공간·설비 데이터 모델 및 관리자 편집·상품 조회 기능 설계·구현",
    actions: [
      "공간과 설비를 분리한 격자 모델을 설계하고 접근 방향을 Bit Flag로 표현했습니다.",
      "좌표 기반 지도에서 상품 위치·상세 이력을 확인하고 관리자가 레이아웃을 편집할 수 있도록 구현했습니다.",
    ],
    result: "상품 위치와 상세 이력을 지도에서 확인하고 창고 레이아웃을 직접 관리할 수 있게 했습니다.",
    limit: "BFS 경로 탐색과 피킹 효율 개선은 구현·실측 범위에 포함하지 않습니다.",
    stack: ["Java", "JPA / JPQL", "MySQL", "Bit Flag"],
    slug: "warehouse-map",
  },
];

const career = [
  {
    company: "코너로지스",
    period: "2024.12 – 2026.02",
    role: "Backend Engineer · Software Team",
    summary: "입고부터 출고·반품까지 통합 관리하는 WMS 개발 및 운영",
    points: [
      "RDS 이전, ProxySQL 연결 관리, 예약 동시성 제어, 이력·통계 Worker 설계",
      "창고 공간 모델링, 바코드·RFID 기반 상품 추적, 위치·재고 관리",
      "현장 작업자 피드백을 반영한 입고·스캔 흐름 개선, 고객사 신규 연동 지원",
    ],
  },
  {
    company: "Studio 3S Korea",
    period: "2020.10 – 2023.04",
    role: "Backend Engineer · S/W팀",
    summary: "CJ대한통운·롯데글로벌로지스 스마트 풀필먼트 자동화 시스템",
    points: [
      "일 평균 주문 10,000건 이상을 처리하는 서버 간 통합 및 외부 장비 연동",
      "RabbitMQ 비동기 전송(전송·처리 시간 약 20~50% 단축)",
      "장애 격리, 실패 재전송 경로, 작업 상태 정합성 및 프로젝트 리딩",
      "해외 협력사 인터페이스 조율·문서화, 신규 개발자 온보딩 및 코드 리뷰",
      "인덱스 개선 및 벌크 삭제 쿼리 전환으로 대량 삭제 시간 10초 → 2초 단축",
    ],
  },
];

const sideProjects = [
  {
    title: "Your Maple",
    period: "2026.09 – 현재 · 개인 서비스",
    summary: "게임 계산·기록 웹 서비스. 2026년 10월부터 약 4주간 집중 개발·배포했습니다.",
    points: [
      "거래 병합 기준과 비원자적 저장 로직을 검토하고 DB 트랜잭션으로 저장·취소 처리 개선",
      "계정 삭제 실수를 계기로 7일 유예·예약 삭제·파일 정리 구조 설계",
      "GitHub Actions 배포 선행 검사 33개 구성(계산, DB 접근 권한, 거래 롤백 등)",
    ],
    url: "https://yourmaple.kr/",
    link: "서비스 보기",
    stack: ["JavaScript", "Supabase / PostgreSQL", "GitHub Actions"],
  },
  {
    title: "Dailyge",
    period: "2024.06 – 2024.11 · 팀 프로젝트",
    summary: "일정·회고 관리 서비스. 사용자·인증, 성능 개선과 품질 영역을 담당하며 배포·운영했습니다.",
    points: [
      "Heap Dump·부하 테스트로 커넥션 누수와 GC 병목을 분석하고 채번 및 캐시 등 복합 개선 적용",
      "당시 회원가입 부하 테스트에서 최대 약 1,800 TPS 확인(운영 트래픽과 구분)",
      "JWT·Refresh Token 인증, 프로젝트 기준 테스트 약 300개·커버리지 80% 이상, REST Docs 문서화",
    ],
    url: "https://github.com/dailyge/dailyge-server",
    link: "GitHub 보기",
    stack: ["Java 17", "Spring Boot 3", "MySQL", "Redis", "JUnit", "REST Docs"],
  },
];

const decisions = [
  { title: "@Transactional을 믿었는데 원자성이 깨졌다", slug: "myisam-rollback-failure", detail: "MyISAM으로 인한 롤백 실패 분석과 InnoDB 전환" },
  { title: "AES-CBC와 GCM의 차이와 성능 비교", slug: "cbc-vs-gcm-performance-comparison", detail: "보안 방식 비교 및 실험의 측정 한계" },
  { title: "세션 키: 충돌 확률보다 예측 불가능성", slug: "session-id-lesson-predictability-over-collision", detail: "과거 설계를 다시 검토한 회고" },
];

const skills = [
  { label: "주력 백엔드", values: ["Java", "Spring Boot", "Spring AOP", "JPA", "MyBatis", "OpenFeign", "Resilience4j"] },
  { label: "데이터·메시징", values: ["MySQL", "PostgreSQL", "Redis", "Redisson", "DocumentDB", "Redis Streams", "RabbitMQ"] },
  { label: "인프라·배포", values: ["AWS EC2", "RDS", "CloudWatch", "ProxySQL", "GitHub Actions"] },
  { label: "개인 개발·학습", values: ["Kotlin", "JavaScript", "Supabase"] },
];

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="사용 기술">
      {items.map((item) => (
        <li key={item} className="rounded-md border border-border px-2 py-0.5 text-xs text-muted">
          {item}
        </li>
      ))}
    </ul>
  );
}

function SectionHeading({ id, title, description }: { id: string; title: string; description?: string }) {
  return (
    <div>
      <h2 id={id} className="scroll-mt-8 text-xl font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>}
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <header>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium tracking-wide text-accent">최지율 · Backend Engineer</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              멈추는 지점과 어긋나는 지점을
              <br className="hidden sm:block" /> 구조로 고칩니다
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              약 4년간 Java·Spring 기반 백엔드를 개발·운영했습니다.
              데이터 정합성, 장애 격리, 성능 최적화를 실제 운영 환경에서 해결하고,
              현장 요구사항을 설계부터 배포까지 연결합니다.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Kotlin은 최근 개인 개발과 학습에 활용하며, AI 도구는 코드·테스트 검토와
              개발 생산성을 높이는 수단으로 사용합니다. 기술 판단과 검증은 직접 담당합니다.
            </p>
            <nav aria-label="포트폴리오 바로가기" className="mt-5 flex flex-wrap gap-3 text-sm font-medium">
              <a href="#projects" className="rounded-lg bg-accent px-3 py-2 text-background hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">대표 사례 보기</a>
              <a href="#career" className="rounded-lg border border-border px-3 py-2 text-foreground hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">경력 보기</a>
              <a href={siteConfig.github} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border px-3 py-2 text-foreground hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">GitHub ↗</a>
              <a href="mailto:beatmejy@gmail.com" className="rounded-lg border border-border px-3 py-2 text-foreground hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">이메일</a>
            </nav>
          </div>
          <Image src="/images/profile.jpg" alt="화이트보드에 설계를 그리며 설명하는 최지율" width={900} height={900} priority className="size-24 shrink-0 rounded-xl border border-border object-cover sm:size-32" />
        </div>
        <dl className="mt-7 grid grid-cols-2 gap-3">
          {highlights.map((highlight) => (
            <div key={highlight.label} className="min-w-0 rounded-xl border border-border bg-surface p-4">
              <dt className="text-xs font-medium text-muted">{highlight.label}</dt>
              <dd>
                <p className="mt-1 break-words text-xl font-semibold tracking-tight text-accent sm:text-2xl">{highlight.value}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{highlight.note}</p>
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <section aria-labelledby="projects" className="flex flex-col gap-4">
        <SectionHeading id="projects" title="대표 사례" description="실무에서 직접 마주한 문제, 담당 범위, 해결 과정과 확인된 결과입니다." />
        <div className="flex flex-col gap-4">
          {cases.map((item) => (
            <article key={item.title} className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="px-5 py-4 sm:px-6">
                <p className="text-xs font-medium text-muted">{item.domain}</p>
                <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight">{item.title}</h3>
                <p className="mt-3 text-sm font-semibold text-accent">{item.highlight}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.problem}</p>
                <p className="mt-3 text-sm leading-relaxed"><span className="font-semibold">담당 범위</span> · {item.role}</p>
                <p className="mt-3 text-sm leading-relaxed"><span className="font-semibold">결과</span> · {item.result}</p>
              </div>
              <details className="border-t border-border px-5 py-3 sm:px-6">
                <summary className="cursor-pointer rounded text-sm font-medium text-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">설계·구현 과정{item.limit ? " 및 보장 범위" : ""}</summary>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
                  {item.actions.map((action) => <li key={action}>{action}</li>)}
                </ul>
                {item.limit && <p className="mt-3 text-sm leading-relaxed text-muted"><span className="font-semibold text-foreground">보장 범위</span> · {item.limit}</p>}
              </details>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 sm:px-6">
                <Tags items={item.stack} />
                {item.slug && <Link href={`/posts/${item.slug}/`} aria-label={`${item.title} 상세 기록 읽기`} className="text-sm font-medium text-accent hover:text-accent-hover">상세 기록 →</Link>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="career" className="flex flex-col gap-4">
        <SectionHeading id="career" title="경력" />
        {career.map((item) => (
          <article key={item.company} className="rounded-xl border border-border p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-1">
              <h3 className="text-base font-semibold">{item.company}</h3>
              <p className="text-xs tabular-nums text-muted">{item.period}</p>
            </div>
            <p className="mt-1 text-sm text-muted">{item.role}</p>
            <p className="mt-3 text-sm font-medium">{item.summary}</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
              {item.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </article>
        ))}
        <div className="rounded-lg border border-border p-4 text-sm leading-relaxed text-muted">
          2023.05 – 2024.11 · F-Lab 멘토링 수료 및 Dailyge 팀 프로젝트 개발·운영
        </div>
      </section>

      <section aria-labelledby="side" className="flex flex-col gap-4">
        <SectionHeading id="side" title="개인 서비스 · 팀 프로젝트" />
        {sideProjects.map((item) => (
          <article key={item.title} className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-1">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="text-xs tabular-nums text-muted">{item.period}</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{item.summary}</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {item.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Tags items={item.stack} />
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-accent hover:text-accent-hover">{item.link} ↗</a>
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="decisions" className="flex flex-col gap-4">
        <SectionHeading id="decisions" title="기술 판단 기록" description="직접 겪은 문제의 원인, 선택의 근거와 이후 확인한 한계를 기록합니다." />
        <ul className="grid gap-3 sm:grid-cols-2">
          {decisions.map((item) => (
            <li key={item.slug} className="rounded-lg border border-border p-4">
              <Link href={`/posts/${item.slug}/`} className="font-semibold text-foreground hover:text-accent">{item.title} →</Link>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.detail}</p>
            </li>
          ))}
          <li className="rounded-lg border border-border p-4">
            <Link href="/posts/" className="font-semibold text-accent hover:text-accent-hover">전체 기술 블로그 글 보기 →</Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="stack" className="flex flex-col gap-4">
        <SectionHeading id="stack" title="기술 역량" />
        <dl className="flex flex-col gap-4">
          {skills.map((skill) => (
            <div key={skill.label} className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-5">
              <dt className="w-28 shrink-0 pt-0.5 text-sm font-medium text-muted">{skill.label}</dt>
              <dd><Tags items={skill.values} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="education" className="flex flex-col gap-4">
        <SectionHeading id="education" title="학력 · 활동" />
        <dl className="space-y-3 text-sm">
          <div className="flex flex-col gap-1 sm:flex-row sm:gap-5"><dt className="w-40 shrink-0 text-muted">2024.10 – 2025.03</dt><dd>글또 10기</dd></div>
          <div className="flex flex-col gap-1 sm:flex-row sm:gap-5"><dt className="w-40 shrink-0 text-muted">2023.07 – 2024.01</dt><dd>F-Lab Java Backend Mentoring 수료</dd></div>
          <div className="flex flex-col gap-1 sm:flex-row sm:gap-5"><dt className="w-40 shrink-0 text-muted">2016.02 – 2022.02</dt><dd>대림대학교 스마트소프트웨어학과 공학사</dd></div>
        </dl>
      </section>

      <section aria-labelledby="links" className="rounded-xl border border-border bg-surface p-5">
        <SectionHeading id="links" title="연락 및 링크" />
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a href="mailto:beatmejy@gmail.com" className="text-accent hover:text-accent-hover">beatmejy@gmail.com</a>
          <a href={siteConfig.github} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-hover">GitHub ↗</a>
          <Link href="/" className="text-accent hover:text-accent-hover">기술 블로그 →</Link>
        </div>
      </section>
    </div>
  );
}
