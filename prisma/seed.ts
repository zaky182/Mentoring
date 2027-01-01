import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding RIUNG Mentoring Monitor database...");

  const adminPass = await bcrypt.hash("admin123", 10);
  const mentorPass = await bcrypt.hash("mentor123", 10);
  const menteePass = await bcrypt.hash("mentee123", 10);

  // 1. Users
  const admin = await prisma.user.upsert({
    where: { nrp: "ADMIN01" },
    update: { role: "ADMIN", isAdmin: true },
    create: {
      nrp: "ADMIN01",
      email: "hr.admin@riung.co.id",
      passwordHash: adminPass,
      name: "HRD / Admin Mentoring",
      jabatan: "HC Development Specialist",
      penempatan: "Head Office / Plant REBH",
      role: "ADMIN",
      isAdmin: true,
    },
  });

  const zaky = await prisma.user.upsert({
    where: { nrp: "0112637" },
    update: { role: "MENTOR", isAdmin: false },
    create: {
      nrp: "0112637",
      email: "zaky.mubarak@riung.co.id",
      passwordHash: mentorPass,
      name: "Zaky Mubarak",
      jabatan: "Plant Section Head",
      penempatan: "Plant REBH",
      role: "MENTOR",
      isAdmin: false,
    },
  });

  const tedi = await prisma.user.upsert({
    where: { nrp: "0220101" },
    update: { role: "MENTEE", isAdmin: false },
    create: {
      nrp: "0220101",
      email: "tedi.julianto@riung.co.id",
      passwordHash: menteePass,
      name: "Tedi Julianto",
      jabatan: "Plant Group Leader / Wheel Section",
      penempatan: "Plant REBH",
      role: "MENTEE",
      isAdmin: false,
    },
  });

  const arifin = await prisma.user.upsert({
    where: { nrp: "0220102" },
    update: { role: "MENTEE", isAdmin: false },
    create: {
      nrp: "0220102",
      email: "arifin.wisnu@riung.co.id",
      passwordHash: menteePass,
      name: "Arifin Wisnu",
      jabatan: "Plant Planner",
      penempatan: "Plant REBH",
      role: "MENTEE",
      isAdmin: false,
    },
  });

  const rochmat = await prisma.user.upsert({
    where: { nrp: "0220103" },
    update: { role: "MENTEE", isAdmin: false },
    create: {
      nrp: "0220103",
      email: "rochmat.saepuddin@riung.co.id",
      passwordHash: menteePass,
      name: "Rochmat Saepuddin",
      jabatan: "Plant Planner / Rotable Part",
      penempatan: "Plant REBH",
      role: "MENTEE",
      isAdmin: false,
    },
  });

  // Check if programs already exist
  const existingCount = await prisma.mentoringProgram.count();
  if (existingCount > 0) {
    console.log("Programs already seeded, skipping program creation.");
    return;
  }

  // =========================================================================
  // PROGRAM 1: TEDI JULIANTO (Stage 3: Mid-Point Submitted)
  // =========================================================================
  await prisma.mentoringProgram.create({
    data: {
      title: "Planning & Scheduling — Pembuatan Roster Section Wheel",
      period: "2025 - 2026",
      status: "ACTIVE",
      currentStage: 3,
      mentorId: zaky.id,
      menteeId: tedi.id,
      logs: {
        create: [
          {
            date: "2025-06-24",
            time: "15:00 - 16:00",
            location: "Selasar Ruang Plant",
            topic:
              "Feedback scheduling pada weekly plan yang dishare oleh planner, khususnya pada section wheel",
            actionPlan:
              "Sdr. Tedi dapat menghitung peluang eksekusi PS di weekly plan yang dishare oleh tim planner, dan dapat memberi feedback bila peluang PS menjadi kecil",
            resolution: "Menghitung pada plan weekly di bulan Juli",
            actionStatus: "DONE",
            createdById: zaky.id,
          },
        ],
      },
      discoverYou: {
        create: {
          date: "2025-06-04",
          preTestTitle:
            "Menghitung jumlah off, jarak off, jumlah cuti, dan jumlah hari malam pada roster mekanik section wheel (hasil penilaian menggunakan seberapa akurat mentee melakukan perhitungan pada roster yang dibuat)",
          preTestScore: 50,
          competencies: {
            create: [
              {
                category: "PENGETAHUAN",
                aspectTitle: "Planning & Scheduling",
                ownedCompetency: "Pemahaman mengenai planning & scheduling",
                currentCondition:
                  "Baru mengerti ketika dijelaskan bahwa planning adalah tentang 'What & How', dan scheduling adalah tentang 'Who & When'",
                sortOrder: 1,
              },
              {
                category: "KETERAMPILAN",
                aspectTitle: "Skill Ms Excel & Kalkulasi Roster",
                ownedCompetency: "Microsoft Excel dalam pembuatan roster",
                currentCondition:
                  "Cukup mampu, beberapa dilakukan manual dan template dari roster sebelumnya",
                sortOrder: 2,
              },
              {
                category: "KETERAMPILAN",
                aspectTitle: "Skill Ms Excel & Kalkulasi Roster",
                ownedCompetency: "Membuat roster berdasarkan jumlah orang",
                currentCondition:
                  "Cukup bisa, namun sebatas short plan, belum long plan",
                sortOrder: 3,
              },
              {
                category: "KETERAMPILAN",
                aspectTitle: "Skill Ms Excel & Kalkulasi Roster",
                ownedCompetency:
                  'Membandingkan "planning" dari tim planner dengan "scheduling" di roster',
                currentCondition:
                  "Bisa, namun memerlukan effort dan waktu yang lebih lama",
                sortOrder: 4,
              },
              {
                category: "SIKAP",
                aspectTitle: "Kedisiplinan",
                ownedCompetency: "Disiplin dalam memberi feedback",
                currentCondition:
                  "Belum memberi feedback, masih sebatas mengikuti planning dari tim planner",
                sortOrder: 5,
              },
            ],
          },
        },
      },
      actionPlans: {
        create: [
          {
            cycle: 1,
            date: "2025-07-01",
            mode: "FOUR_STEP",
            trainings: {
              create: [
                {
                  title: "Microsoft Excel (Self Learning)",
                  targetCompetency:
                    "Memahami trik & tips pada Ms Excel terutama dalam pembuatan roster",
                  trainingDate: "2025-07-01",
                  sortOrder: 1,
                },
                {
                  title: "Pembuatan Roster (Join dengan Mentor)",
                  targetCompetency:
                    "Mengerti perhitungan dalam pembuatan roster",
                  trainingDate: "2025-07-01",
                  sortOrder: 2,
                },
              ],
            },
            evalItems: {
              create: [
                {
                  activity: "Literasi digital untuk Ms Excel",
                  result: "TERLAKSANA",
                  sortOrder: 1,
                },
              ],
            },
            steps: {
              create: [
                {
                  stepKey: "I_DO_YOU_SEE",
                  stepLabel: "I Do, You See",
                  planActivity:
                    "Mentor menjelaskan perhitungan roster, kemudian mempraktekkan menggunakan data dummy",
                  planTimeframe: "2025-07-01",
                  actualActivity:
                    "Mentor menjelaskan perhitungan roster, kemudian mempraktekkan menggunakan data dummy dan mentee telah memperhatikan serta cukup mengerti",
                  actualTimeframe: "2025-07-01",
                  feedbackApresiasi:
                    "Respon yang baik dari mentee, terima kasih telah aktif dan diskusi terutama pada case-case tertentu",
                  feedbackEvaluasi:
                    "Dalam penentuan shift, harus mampu mengerti perbandingan jumlah orang dengan beban kerja",
                  feedbackMotivasi:
                    "Terus latih dengan mencoba berbagai kombinasi situasi",
                  sortOrder: 1,
                },
                {
                  stepKey: "I_DO_YOU_HELP",
                  stepLabel: "I Do, You Help",
                  planActivity:
                    "Bagian perhitungan dilakukan oleh mentor, bagian distribusi shift dilakukan oleh mentee dalam pembuatan roster",
                  planTimeframe: "2025-07-01",
                  actualActivity:
                    "Bagian perhitungan dilakukan oleh mentor, bagian distribusi shift dilakukan oleh mentee dalam pembuatan roster",
                  actualTimeframe: "2025-07-01",
                  feedbackApresiasi:
                    "Mentee sudah tambah mengerti, terima kasih sudah berusaha",
                  feedbackEvaluasi:
                    "Saat menentukan distribusi shift di roster, pastikan diimbangi dengan komposisi kompetensi man power",
                  feedbackMotivasi: "Terus lakukan banyak simulasi",
                  sortOrder: 2,
                },
                {
                  stepKey: "YOU_DO_I_HELP",
                  stepLabel: "You Do, I Help",
                  planActivity:
                    "Mentee melakukan bagian perhitungan roster, dan mentor sebagai finishing saja di bagian distribusi shift",
                  planTimeframe: "2025-07-01",
                  actualActivity:
                    "Mentee melakukan bagian perhitungan roster, dan mentor sebagai finishing saja di bagian distribusi shift",
                  actualTimeframe: "2025-07-01",
                  feedbackApresiasi:
                    "Terima kasih telah berusaha, perkembangan yang baik",
                  feedbackEvaluasi:
                    "Sudah mengerti perhitungan matematis roster, perlu melakukan simulasi lebih banyak",
                  feedbackMotivasi: "Terus lakukan simulasi yang lain",
                  sortOrder: 3,
                },
                {
                  stepKey: "YOU_DO_I_SEE",
                  stepLabel: "You Do, I See",
                  planActivity:
                    "Mentee secara penuh membuat roster (perhitungan hingga distribusi shift), mentor hanya memperhatikan dan sesekali memvalidasi perhitungan mentee",
                  planTimeframe: "2025-07-01",
                  actualActivity:
                    "Mentee secara penuh membuat roster (perhitungan hingga distribusi shift), mentor hanya memperhatikan dan sesekali memvalidasi perhitungan mentee",
                  actualTimeframe: "2025-07-01",
                  feedbackApresiasi:
                    "Hasil yang bagus dari banyak latihan, perhitungan sudah dimengerti dengan baik, distribusi shift juga sudah cukup merata.",
                  feedbackEvaluasi:
                    "Tetap selalu dilakukan perhitungan dengan simulasi yang lain, untuk antisipasi ketika ada perubahan ketika roster berjalan",
                  feedbackMotivasi: "Terus lakukan simulasi yang lain",
                  sortOrder: 4,
                },
              ],
            },
          },
        ],
      },
      midPoint: {
        create: {
          date: "2025-10-10",
          status: "SUBMITTED",
          evalLevel3Json: JSON.stringify([
            {
              target:
                "Memahami trik & tips pada Ms Excel terutama dalam pembuatan roster",
              result: "TERPENUHI",
            },
            {
              target: "Mengerti perhitungan dalam pembuatan roster",
              result: "TERPENUHI",
            },
          ]),
          q1Overall:
            "Program berjalan dengan baik, sekalipun kegiatan dilakukan dengan non formal. Respon mentee cukup baik, karena kegiatan diselaraskan dengan pekerjaan.",
          q2Resources:
            "Sumber daya terpenuhi, literasi dapat dicari secara online.",
          q3Relationship:
            'Interaksi dengan mentee baik, mentee antusias dan tidak "nervous".',
          q4Collaboration: "Ya, pengaturan man power menjadi lebih efektif.",
          q5LogHelpful:
            "Cukup membantu, namun sepertinya log & actionnya terlalu kompleks di spreadsheet.",
          q6Additional: "-",
          att1: 5.0,
          att2: 4.6,
          att3: 4.6,
          disc1: 5.0,
          disc2: 4.6,
          disc3: 4.8,
          beh1: 4.4,
          beh2: 4.4,
          beh3: 4.8,
          summaryNote:
            "Mentee menunjukkan konsistensi tinggi dalam kehadiran, kedisiplinan, dan perkembangan perilaku positif. Area yang dapat terus ditingkatkan adalah komunikasi proaktif dan percaya diri saat menyampaikan ide.",
        },
      },
    },
  });

  // =========================================================================
  // PROGRAM 2: ARIFIN WISNU (Stage 1: Discover You)
  // =========================================================================
  await prisma.mentoringProgram.create({
    data: {
      title: "Pembuatan Laporan BPO (Budget Propose Only) Bulanan",
      period: "2025 - 2026",
      status: "ACTIVE",
      currentStage: 1,
      mentorId: zaky.id,
      menteeId: arifin.id,
      logs: {
        create: [
          {
            date: "2025-07-05",
            time: "16:00 - 17:00",
            location: "Ruang Plant",
            topic: "Pembuatan laporan BPO bulanan",
            actionPlan: "Sdr. Arifin Wisnu dapat membuat laporan BPO bulanan",
            resolution: "Membuat laporan BPO pada Juli & Agustus",
            actionStatus: "ON_PROGRESS",
            createdById: zaky.id,
          },
        ],
      },
      discoverYou: {
        create: {
          date: "2025-07-02",
          preTestTitle:
            "Simulasi test dalam pembuatan BPO (hasil penilaian menggunakan seberapa sering mentee membuat laporan BPO dibanding dengan planner yang lain, serta pengetahuan mengenai BPO)",
          preTestScore: null,
          competencies: {
            create: [
              {
                category: "PENGETAHUAN",
                aspectTitle: "Faktor penyusun dalam BPO",
                ownedCompetency:
                  "Pengetahuan mengenai faktor apa saja yang dimasukkan dalam BPO",
                currentCondition:
                  "Belum mengetahui secara sepenuhnya, karena selama ini masih dikerjakan person yang lain",
                sortOrder: 1,
              },
              {
                category: "KETERAMPILAN",
                aspectTitle: "Membuat Laporan",
                ownedCompetency: "Membuat BPO (Budget Propose Only)",
                currentCondition:
                  "Belum tervalidasi dalam membuat laporan BPO, karena selama ini masih dikerjakan person yang lain",
                sortOrder: 2,
              },
              {
                category: "SIKAP",
                aspectTitle: "Aktif dalam pembuatan laporan",
                ownedCompetency: "Proaktif dalam pembuatan laporan bulanan",
                currentCondition:
                  "Belum mencoba mengambil tanggung jawab untuk membuat BPO",
                sortOrder: 3,
              },
            ],
          },
        },
      },
    },
  });

  // =========================================================================
  // PROGRAM 3: ROCHMAT SAEPUDDIN (Stage 5: Completed + Final Review + Survey)
  // =========================================================================
  await prisma.mentoringProgram.create({
    data: {
      title: "Management & Dashboard Rotable Part di Google Spreadsheet",
      period: "2025 - 2026",
      status: "COMPLETED",
      currentStage: 5,
      mentorId: zaky.id,
      menteeId: rochmat.id,
      logs: {
        create: [
          {
            date: "2025-07-05",
            time: "10:00 - 10:30",
            location: "Ruang Plant",
            topic: "Pembuatan dashboard rotable part di Google Sheet",
            actionPlan:
              "Sdr. Rochmat Saepuddin sebagai inisiator dalam membuat dashboard rotable part di GSheet, dengan melibatkan partisipasi aktif dari user dan planner lainnya",
            resolution: "Membuat dashboard rotable part sejak Juli dan Agustus",
            actionStatus: "DONE",
            createdById: zaky.id,
          },
        ],
      },
      discoverYou: {
        create: {
          date: "2025-07-02",
          preTestTitle:
            "Simulasi test dalam pembuatan dashboard rotable part (tanya jawab dan pengamatan visual mengenai formula dan pembuatan dashboard di Google Sheet)",
          preTestScore: 70,
          competencies: {
            create: [
              {
                category: "PENGETAHUAN",
                aspectTitle: "Management Rotable Part",
                ownedCompetency:
                  "Pengaturan Rotable part berdasarkan input dari kondisi yang ada",
                currentCondition: "Telah mengetahui dan memiliki datanya",
                sortOrder: 1,
              },
              {
                category: "KETERAMPILAN",
                aspectTitle:
                  "Membuat Dashboard online di spreadsheet untuk rotable part",
                ownedCompetency:
                  "Kemampuan menggunakan Google Spreadsheet sebagai media membuat dashboard rotable part",
                currentCondition:
                  "Belum sepenuhnya seperti menggunakan di Excel",
                sortOrder: 2,
              },
              {
                category: "SIKAP",
                aspectTitle: "Inisiatif",
                ownedCompetency:
                  "Pro aktif dalam mengelola data dari user (GL lapangan) dan ambil bagian untuk mengolah data dalam bentuk dashboard",
                currentCondition:
                  "Komunikasi masih belum rutin, dan dashboard belum dibuat",
                sortOrder: 3,
              },
            ],
          },
        },
      },
      actionPlans: {
        create: [
          {
            cycle: 1,
            date: "2025-08-30",
            mode: "FOUR_STEP",
            trainings: {
              create: [
                {
                  title: "Google Spreadsheet (Self Learning)",
                  targetCompetency:
                    "Mampu menggunakan Google Spreadsheet secara advance & membuat dashboard",
                  trainingDate: "2025-08-09",
                  sortOrder: 1,
                },
              ],
            },
            evalItems: {
              create: [
                {
                  activity: "Literasi digital Google Spreadsheet",
                  result: "TERLAKSANA",
                  sortOrder: 1,
                },
              ],
            },
            steps: {
              create: [
                {
                  stepKey: "I_DO_YOU_SEE",
                  stepLabel: "I Do, You See",
                  planActivity:
                    'Mentor membuat sample table dari data lain "data weekly plan" menggunakan Google Spreadsheet, mentee memperhatikan',
                  planTimeframe: "2025-08-09",
                  actualActivity:
                    "Mentor membuat sample table, mentee mudah mengerti karena sudah terbiasa dengan Excel yang mirip dengan Google Spreadsheet",
                  actualTimeframe: "2025-08-09",
                  feedbackApresiasi:
                    "Respon yang baik dari mentee, terima kasih telah aktif dan diskusi hingga mengenai formula di GSheet",
                  feedbackEvaluasi:
                    "Excel & GSheet yang nyaris sama membuat mentee lebih cepat mengerti, hanya perlu penyesuaian beberapa formula",
                  feedbackMotivasi:
                    "Bisa dicoba berulang-ulang, dengan harapan lebih cepat mengerti",
                  sortOrder: 1,
                },
                {
                  stepKey: "I_DO_YOU_HELP",
                  stepLabel: "I Do, You Help",
                  planActivity:
                    'Bersama dengan mentee, membuat table untuk "Rotable part" di Google Sheet',
                  planTimeframe: "2025-08-09",
                  actualActivity:
                    'Pembuatan table untuk "Rotable Part" dilakukan oleh mentor dan mentee',
                  actualTimeframe: "2025-08-09",
                  feedbackApresiasi:
                    "Terima kasih, terlihat progress yang lebih cepat",
                  feedbackEvaluasi:
                    "Perlu fokus bagaimana table yang dibuat menjadi informatif bagi user (GL)",
                  feedbackMotivasi:
                    "Bisa dicoba berulang-ulang, dengan harapan lebih cepat mengerti",
                  sortOrder: 2,
                },
                {
                  stepKey: "YOU_DO_I_HELP",
                  stepLabel: "You Do, I Help",
                  planActivity:
                    'Bersama dengan mentee, menyempurnakan table "Rotable part" di Google Sheet',
                  planTimeframe: "2025-08-09",
                  actualActivity:
                    'Penyempurnaan table untuk "Rotable Part" dilakukan kolaboratif oleh mentor dan mentee',
                  actualTimeframe: "2025-08-09",
                  feedbackApresiasi:
                    "Terima kasih, terlihat progress yang lebih cepat",
                  feedbackEvaluasi:
                    "Perlu fokus bagaimana table yang dibuat menjadi informatif bagi user (GL)",
                  feedbackMotivasi:
                    "Bisa dicoba berulang-ulang, dengan harapan lebih cepat mengerti",
                  sortOrder: 3,
                },
                {
                  stepKey: "YOU_DO_I_SEE",
                  stepLabel: "You Do, I See",
                  planActivity:
                    "Mentee membuat table Google Spreadsheet, dan coba mengulik pembuatan dashboard, mentor memperhatikan",
                  planTimeframe: "2025-08-09",
                  actualActivity:
                    "Mentee membuat table Google Spreadsheet dan mengulik dashboard; ada kesulitan pada pembuatan chart karena berbeda dengan Ms Excel",
                  actualTimeframe: "2025-08-09",
                  feedbackApresiasi: "Terima kasih sudah sejauh ini",
                  feedbackEvaluasi:
                    "Perlu mencoba dan mengulik untuk pembuatan chart di Google Spreadsheet",
                  feedbackMotivasi:
                    "Bisa dicoba berulang-ulang, sehingga dashboard dapat terbuat",
                  sortOrder: 4,
                },
              ],
            },
          },
          {
            cycle: 2,
            date: "2026-03-02",
            mode: "COLLABORATIVE",
            trainings: {
              create: [
                {
                  title: "Google Spreadsheet Chart & Dashboard (Self Learning)",
                  targetCompetency:
                    "Mampu membuat dashboard interaktif di Google Spreadsheet",
                  trainingDate: "2026-03-02",
                  sortOrder: 1,
                },
              ],
            },
            evalItems: {
              create: [
                {
                  activity: "Literasi digital Google Spreadsheet",
                  result: "TERLAKSANA",
                  sortOrder: 1,
                },
                {
                  activity: "Pembuatan chart untuk data rotable part",
                  result: "TERLAKSANA",
                  sortOrder: 2,
                },
              ],
            },
            steps: {
              create: [
                {
                  stepKey: "COLLAB_1",
                  stepLabel: "Sesi 1 — Eksplorasi Chart Data Rotable Part",
                  planActivity:
                    "Pembuatan chart sederhana berdasarkan data rotable part bersama mentor",
                  planTimeframe: "2026-03-02",
                  actualActivity:
                    "Mentor & mentee membuat chart sederhana berdasarkan data dari rotable part dengan melihat referensi literasi digital",
                  actualTimeframe: "2026-03-02",
                  feedbackApresiasi:
                    "Respon yang baik dari mentee, terima kasih telah aktif dan diskusi",
                  feedbackEvaluasi:
                    "Hanya perlu banyak mencoba variasi visualisasi chart",
                  feedbackMotivasi:
                    "Terus coba berulang-ulang agar makin mahir",
                  sortOrder: 1,
                },
                {
                  stepKey: "COLLAB_2",
                  stepLabel: "Sesi 2 — Finalisasi Dashboard Informatif untuk GL",
                  planActivity:
                    "Mentee menyusun dashboard lengkap dengan chart informatif bagi user (GL)",
                  planTimeframe: "2026-03-04",
                  actualActivity:
                    "Mentee berhasil membuat table & dashboard chart yang informatif untuk kebutuhan operasional GL",
                  actualTimeframe: "2026-03-04",
                  feedbackApresiasi:
                    "Terima kasih sudah sejauh ini, perkembangan semakin maju dari sebelumnya",
                  feedbackEvaluasi:
                    "Terus kembangkan agar dashboard makin mudah dibaca dan up-to-date",
                  feedbackMotivasi:
                    "Pertahankan inisiatif kolaborasi dengan user lapangan",
                  sortOrder: 2,
                },
              ],
            },
          },
        ],
      },
      midPoint: {
        create: {
          date: "2025-11-01",
          status: "SUBMITTED",
          evalLevel3Json: JSON.stringify([
            {
              target: "Mampu menggunakan Google Spreadsheet secara advance",
              result: "TERPENUHI",
            },
            {
              target: "Mampu membuat dashboard di Google Spreadsheet",
              result: "BUTUH_WAKTU",
            },
          ]),
          q1Overall:
            "Program berjalan dengan baik, sekalipun kegiatan dilakukan dengan non formal. Respon mentee cukup baik karena diselaraskan dengan pekerjaan.",
          q2Resources:
            "Sumber daya terpenuhi, literasi dapat dicari secara online.",
          q3Relationship:
            "Interaksi dengan mentee baik, sepakat dengan aktivitas yang dilakukan dapat meningkatkan skill masing-masing.",
          q4Collaboration:
            "Ya, beberapa pekerjaan diharapkan menjadi lebih mudah.",
          q5LogHelpful:
            'Ya, cukup membantu, namun untuk case ini metode "I Do You See → You Do I See" kurang match.',
          q6Additional:
            'Perlu metode lain pada case yang sifatnya "belajar bersama".',
          att1: 5.0,
          att2: 5.0,
          att3: 4.5,
          disc1: 5.0,
          disc2: 4.6,
          disc3: 4.8,
          beh1: 4.4,
          beh2: 4.4,
          beh3: 4.8,
          summaryNote:
            "Mentee menunjukkan hasil Sangat Baik (4.72). Pembuatan dashboard dilanjutkan pada siklus Action Plan 2 dengan pendekatan belajar bersama.",
        },
      },
      finalReview: {
        create: {
          date: "2026-03-10",
          status: "SUBMITTED",
          r1Overview:
            'Ini menjadi pengalaman baru dan menarik, karena secara langsung memberikan wadah dalam transfer ilmu seperti metode "Feynman Technique". Aktivitas ini juga menjadikan mentor untuk mengulik kembali ilmu yang baru maupun ilmu yang telah dimiliki sebelumnya.',
          r2HelpMentee:
            "Ya, karena ada proses delegasi serta transfer ilmu dalam proses mentoring ini.",
          r3MostUseful:
            'Bagian "I Do, You Help" & "You Do, I Help" karena ada kolaborasi dalam prosesnya, bagian-bagian yang kurang akan terlihat dan dapat langsung dibenahi.',
          r4Recommend:
            'Untuk beberapa aktivitas yang sifatnya memerlukan pendelegasian serta pengembangan dalam "mengajar & mendidik" orang, pengalaman ini patut direkomendasikan.',
          r5MentorAgain:
            "Sejujurnya, melihat benefit yang didapat, saya berpikir saya perlu menjadi mentee juga.",
          r6Additional:
            "Ini pengalaman yang menarik dan menambah soft skill komunikasi & coaching.",
          postTestScore: 85,
          remedialScore: null,
          finalAttendance: 4.0,
          finalDiscipline: 5.0,
          finalBehavior: 5.0,
          behaviorSummary:
            "Mentee menunjukkan perubahan perilaku yang sangat positif, proaktif berkolaborasi dengan GL lapangan, dan disiplin menuntaskan dashboard rotable part.",
          overallConclusion:
            "Program mentoring dinilai berjalan dengan baik dan efektif, berdasarkan pencapaian peningkatan skor post-test (70 → 85, Lulus), kepuasan mentee yang berada di kategori Sangat Baik (4.9), serta perkembangan perilaku mentee yang menunjukkan hasil Sangat Baik (4.67) secara konsisten. Program ini layak untuk dilanjutkan atau direplikasi.",
        },
      },
      menteeSurvey: {
        create: {
          experienceScore: 4.9,
          programSatisfactionScore: 4.9,
          experienceNote:
            "Mentee menilai program mentoring sangat memuaskan dan aplikatif langsung ke pekerjaan harian.",
          programTestimonial:
            "Program yang harus dilanjutkan untuk percepatan pengembangan karyawan agar tujuan dan cita-cita perusahaan lebih dapat terwujud dengan target-target yang telah disepakati bersama karyawan yang berintegritas tinggi.",
        },
      },
    },
  });

  console.log("Seeding complete!", {
    admin: admin.nrp,
    mentor: zaky.nrp,
    mentees: [tedi.nrp, arifin.nrp, rochmat.nrp],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
