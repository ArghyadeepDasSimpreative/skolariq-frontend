// import { useEffect, useMemo, useState } from "react"
// import {
//     FiEdit3,
//     FiTarget,
//     FiCompass,
//     FiCalendar,
//     FiBarChart2,
//     FiTrendingUp,
//     FiChevronDown,
//     FiInfo,
//     FiClock,
//     FiChevronRight,
//     FiGlobe,
//     FiHome,
// } from "react-icons/fi"
// import {
//     Bar,
//     BarChart,
//     CartesianGrid,
//     Legend,
//     Line,
//     LineChart,
//     ResponsiveContainer,
//     Tooltip,
//     XAxis,
//     YAxis,
// } from "recharts"
// import RootLayout from "../../../components/RootLayout"
// import {
//     fetchStudentPri,
//     fetchStudentPlatformAveragePri,
//     fetchStudentSectionComparison,
//     fetchStudentPerformanceTimeLine,
//     fetchNonCodingSubjects,
//     fetchStudentSubjectPerformance,
//     fetchStudentAssessmentTimeline,
//     fetchStudentExamSubjectPerformance,
//     fetchStudentGlobalYearPlatformAveragePri,
//     fetchStudentGlobalSectionComparison,
//     fetchStudentGlobalPerformanceTimeLine,
//     fetchStudentGlobalSubjectPerformance,
//     fetchStudentGlobalAssessmentTimeline,
//     fetchStudentGlobalExamSubjectPerformance,
//     fetchStudentSelfPriInTen,
//     fetchStudentSubjectWriteups,
// } from "../../../api/dashboard-v2"
// import StudentPriBadge from "./StudentPriBadge"

// const FALLBACKS = {
//     subscriptionType: "Institute unavailable",
//     department: "Department unavailable",
// }

// const TONE_STYLES = {
//     green: {
//         card: "bg-emerald-50",
//         icon: "bg-emerald-500",
//         label: "text-emerald-600",
//     },
//     blue: {
//         card: "bg-indigo-50",
//         icon: "bg-indigo-500",
//         label: "text-indigo-500",
//     },
//     gray: {
//         card: "border border-gray-200 bg-gray-50",
//         icon: "bg-gray-400",
//         label: "text-gray-500",
//     },
//     orange: {
//         card: "bg-orange-50",
//         icon: "bg-orange-500",
//         label: "text-orange-500",
//     },
// }

// const ASSESSMENT_COLORS = [
//     { accent: "#7c3aed", tint: "#f5f3ff" },
//     { accent: "#c026d3", tint: "#fdf4ff" },
//     { accent: "#0891b2", tint: "#ecfeff" },
//     { accent: "#4f46e5", tint: "#eef2ff" },
//     { accent: "#db2777", tint: "#fdf2f8" },
//     { accent: "#9333ea", tint: "#faf5ff" },
//     { accent: "#0f766e", tint: "#f0fdfa" },
// ]

// const Shimmer = ({ className = "" }) => (
//     <div
//         className={`relative overflow-hidden rounded-md bg-gray-200 ${className}`}
//     >
//         <div className="absolute inset-0 -translate-x-full animate-[sd-shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
//     </div>
// )

// const normalizeResponse = (response) =>
//     response?.data ?? response ?? {}

// const normalizeText = (value) =>
//     String(value ?? "")
//         .trim()
//         .toLowerCase()

// const normalizeNumber = (
//     value,
//     fallback = 0
// ) => {
//     const parsed = Number(value)

//     return Number.isFinite(parsed)
//         ? parsed
//         : fallback
// }

// const readMetric = (value) => {
//     if (value === null || value === undefined || value === "") return null
//     const number = Number(value)
//     return Number.isFinite(number) ? number : null
// }

// const formatMetric = (value, suffix = "") => {
//     const number = readMetric(value)
//     return number === null ? "N/A" : `${formatPercentage(number)}${suffix}`
// }

// const ApiErrorCard = ({ title, message }) => (
//     <div role="alert" className="flex min-h-[120px] flex-col justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4">
//         <div className="flex items-center gap-2 text-[12px] font-semibold text-red-700">
//             <FiInfo /> {title}
//         </div>
//         <p className="text-[12px] leading-5 text-red-600">{message || "Unable to load this section. Please try refreshing."}</p>
//     </div>
// )

// const roundToTwoDecimals = (value) => {
//     const numberValue =
//         normalizeNumber(value, 0)

//     return (
//         Math.round(
//             (
//                 numberValue +
//                 Number.EPSILON
//             ) * 100
//         ) / 100
//     )
// }

// const clampPercentage = (value) => {
//     const numberValue = Number(value)

//     if (!Number.isFinite(numberValue)) {
//         return 0
//     }

//     return Math.max(
//         0,
//         Math.min(100, numberValue)
//     )
// }

// const parsePercentage = (value) => {
//     if (
//         value === null ||
//         value === undefined ||
//         value === ""
//     ) {
//         return 0
//     }

//     const parsedValue =
//         Number.parseFloat(
//             String(value)
//                 .replace("%", "")
//                 .trim()
//         )

//     return Number.isFinite(parsedValue)
//         ? clampPercentage(parsedValue)
//         : 0
// }

// /*
//  * Uses the percentage already returned by the API. Only when that
//  * percentage is missing/null does it fall back to marks / total_marks
//  * (both of which exist in the same response rows). Never throws and
//  * never divides by zero.
//  */
// const resolvePercentage = (
//     percentage,
//     obtainedMarks,
//     totalMarks
// ) => {
//     if (
//         percentage !== null &&
//         percentage !== undefined &&
//         percentage !== ""
//     ) {
//         return parsePercentage(percentage)
//     }

//     const obtained = readMetric(obtainedMarks)
//     const total = readMetric(totalMarks)

//     if (
//         obtained === null ||
//         total === null ||
//         total <= 0
//     ) {
//         return 0
//     }

//     return clampPercentage(
//         roundToTwoDecimals(
//             (obtained / total) * 100
//         )
//     )
// }

// const formatPercentage = (value) => {
//     const numberValue = Number(value)

//     if (!Number.isFinite(numberValue)) {
//         return "0"
//     }

//     return Number.isInteger(numberValue)
//         ? String(numberValue)
//         : numberValue
//             .toFixed(2)
//             .replace(/\.?0+$/, "")
// }

// const truncateText = (
//     value,
//     maxLength = 16
// ) => {
//     const text = String(value || "")

//     if (text.length <= maxLength) {
//         return text
//     }

//     return `${text.slice(
//         0,
//         maxLength
//     )}…`
// }

// const formatTimelineDate = (value) => {
//     if (!value) {
//         return ""
//     }

//     const date = new Date(value)

//     if (Number.isNaN(date.getTime())) {
//         return ""
//     }

//     return new Intl.DateTimeFormat(
//         "en-US",
//         {
//             month: "short",
//             day: "numeric",
//         }
//     ).format(date)
// }

// const formatAssessmentDateTime = (
//     value
// ) => {
//     if (!value) {
//         return "N/A"
//     }

//     const date = new Date(value)

//     if (Number.isNaN(date.getTime())) {
//         return "N/A"
//     }

//     return new Intl.DateTimeFormat(
//         "en-US",
//         {
//             month: "short",
//             day: "numeric",
//             year: "numeric",
//             hour: "numeric",
//             minute: "2-digit",
//         }
//     ).format(date)
// }

// const safelyParseUserData = () => {
//     try {
//         const storedUserData =
//             localStorage.getItem(
//                 "userData"
//             )

//         if (!storedUserData) {
//             return null
//         }

//         return JSON.parse(
//             storedUserData
//         )
//     } catch (error) {
//         console.error(
//             "Failed to parse userData from localStorage:",
//             error
//         )

//         return null
//     }
// }

// const getDaysCaption = (
//     daysLeft
// ) => {
//     const normalizedDays =
//         normalizeNumber(
//             daysLeft,
//             0
//         )

//     if (normalizedDays === 0) {
//         return "Today"
//     }

//     if (normalizedDays === 1) {
//         return "1 Day"
//     }

//     return `${normalizedDays} Days`
// }

// const StatCardSkeleton = () => (
//     <div className="flex min-h-[120px] flex-col gap-2.5 rounded-2xl border border-gray-100 bg-gray-50 p-4">
//         <div className="flex items-center gap-2.5">
//             <Shimmer className="h-[30px] w-[30px] rounded-[9px]" />
//             <Shimmer className="h-3 w-3/5" />
//         </div>

//         <Shimmer className="mt-1 h-6 w-1/2" />
//         <Shimmer className="h-[11px] w-3/4" />
//     </div>
// )

// const StatCard = ({
//     tone,
//     icon,
//     label,
//     value,
//     caption,
//     captionClass,
//     valueClass,
//     captionNode,
// }) => {
//     const styles =
//         TONE_STYLES[tone] ||
//         TONE_STYLES.gray

//     return (
//         <div
//             className={`flex min-h-[120px] flex-col gap-2.5 rounded-2xl p-4 ${styles.card}`}
//         >
//             <div className="flex items-center gap-2.5">
//                 <div
//                     className={`flex h-[30px] w-[30px] min-w-[30px] items-center justify-center rounded-[9px] text-[15px] text-white ${styles.icon}`}
//                 >
//                     {icon}
//                 </div>

//                 <span
//                     className={`text-[13px] font-semibold ${styles.label}`}
//                 >
//                     {label}
//                 </span>
//             </div>

//             <div
//                 className={`font-bold tracking-tight text-gray-900 ${valueClass ||
//                     "text-[26px]"
//                     }`}
//             >
//                 {value}
//             </div>

//             {captionNode ? (
//                 captionNode
//             ) : (
//                 <div
//                     className={`text-[12.5px] ${captionClass ||
//                         "text-gray-500"
//                         }`}
//                 >
//                     {caption}
//                 </div>
//             )}
//         </div>
//     )
// }

// const GradedPracticeCaption = ({
//     gradedCount,
//     practiceCount,
// }) => (
//     <div className="flex items-center gap-2 text-[11px] text-gray-500">
//         <span className="whitespace-nowrap">
//             <span className="font-semibold text-gray-700">
//                 {gradedCount}
//             </span>{" "}
//             Graded
//         </span>

//         <span className="h-3 w-px shrink-0 bg-gray-300" />

//         <span className="whitespace-nowrap">
//             <span className="font-semibold text-gray-700">
//                 {practiceCount}
//             </span>{" "}
//             Practice
//         </span>
//     </div>
// )

// const ChartPanelSkeleton = ({
//     title,
// }) => (
//     <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 sm:p-5">
//         <div className="mb-5 text-[13px] font-semibold text-gray-700">
//             {title}
//         </div>

//         <div className="flex flex-col gap-4">
//             {[1, 2, 3, 4].map(
//                 (item) => (
//                     <div
//                         key={item}
//                         className="grid grid-cols-[90px_minmax(0,1fr)_76px] items-center gap-3"
//                     >
//                         <Shimmer className="h-3 w-full" />
//                         <Shimmer className="h-3 w-full rounded-full" />
//                         <Shimmer className="h-3 w-full" />
//                     </div>
//                 )
//             )}
//         </div>
//     </div>
// )

// const ComparisonLegend = ({
//     platformLabel = "Platform Avg",
// }) => (
//     <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-500">
//         <div className="flex items-center gap-1.5">
//             <span className="h-3 w-3 rounded-[4px] bg-orange-500" />
//             <span>{platformLabel}</span>
//         </div>

//         <div className="flex items-center gap-1.5">
//             <span className="h-3 w-3 rounded-[4px] bg-blue-600" />
//             <span>My Avg</span>
//         </div>
//     </div>
// )
// const ComparisonRow = ({
//     item,
// }) => {
//     const platformPercentage =
//         clampPercentage(
//             item?.platform_percentage
//         )

//     const studentPercentage =
//         clampPercentage(
//             item?.student_percentage
//         )

//     const subjectName =
//         item?.subject ||
//         item?.level1_name ||
//         item?.section_name ||
//         "Subject"

//     const smallerPercentage =
//         Math.min(
//             platformPercentage,
//             studentPercentage
//         )

//     const largerPercentage =
//         Math.max(
//             platformPercentage,
//             studentPercentage
//         )

//     const excessPercentage =
//         Math.max(
//             0,
//             largerPercentage -
//             smallerPercentage
//         )

//     const platformIsSmaller =
//         platformPercentage <=
//         studentPercentage

//     const smallerBarClass =
//         platformIsSmaller
//             ? "bg-orange-500"
//             : "bg-blue-600"

//     const excessBarClass =
//         platformIsSmaller
//             ? "bg-blue-600"
//             : "bg-orange-500"

//     const hasExcess =
//         excessPercentage > 0

//     return (
//         <div className="grid grid-cols-[88px_minmax(0,1fr)_88px] items-center gap-3 sm:grid-cols-[145px_minmax(0,1fr)_108px]">
//             <div
//                 className="truncate text-[12px] font-medium text-gray-600"
//                 title={subjectName}
//             >
//                 {subjectName}
//             </div>

//             <div className="relative h-[11px] overflow-hidden rounded-full bg-gray-300">
//                 {smallerPercentage > 0 ? (
//                     <div
//                         className={`absolute inset-y-0 left-0 transition-[width] duration-500 ${smallerBarClass} ${hasExcess
//                             ? "rounded-l-full"
//                             : "rounded-full"
//                             }`}
//                         style={{
//                             width: `${smallerPercentage}%`,
//                         }}
//                     />
//                 ) : null}

//                 {hasExcess ? (
//                     <div
//                         className={`absolute inset-y-0 rounded-r-full transition-[left,width] duration-500 ${excessBarClass}`}
//                         style={{
//                             left: `${smallerPercentage}%`,
//                             width: `${excessPercentage}%`,
//                         }}
//                     />
//                 ) : null}
//             </div>

//             <div className="whitespace-nowrap text-right text-[11px] font-semibold">
//                 <span className="text-orange-500">
//                     {formatPercentage(
//                         platformPercentage
//                     )}
//                     %
//                 </span>

//                 <span className="mx-1 text-gray-400">
//                     vs
//                 </span>

//                 <span className="text-blue-600">
//                     {formatPercentage(
//                         studentPercentage
//                     )}
//                     %
//                 </span>
//             </div>
//         </div>
//     )
// }

// const SectionComparisonPanel = ({
//     loading,
//     data,
//     error,
//     comparisonScope = "institute",
// }) => {
//     if (loading) {
//         return (
//             <ChartPanelSkeleton
//                 title={
//                     comparisonScope === "global"
//                         ? "My Average Vs Global Average"
//                         : "My Average Vs Institute Average"
//                 }
//             />
//         )
//     }

//     const comparison =
//         Array.isArray(
//             data?.comparison
//         )
//             ? data.comparison
//             : []

//     const platformLabel =
//         comparisonScope === "global"
//             ? "Global Avg"
//             : "Institute Avg"

//     return (
//         <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-4 sm:p-5">
//             <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                 <div className="flex items-center gap-2">
//                     <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gray-400 text-gray-500">
//                         <FiBarChart2 className="text-[11px]" />
//                     </span>

//                     <h3 className="text-[13px] font-semibold text-gray-700">
//                         {comparisonScope === "global"
//                             ? "My Average Vs Global Average"
//                             : "My Average Vs Institute Average"}
//                     </h3>
//                 </div>

//                 <ComparisonLegend
//                     platformLabel={
//                         platformLabel
//                     }
//                 />
//             </div>

//             {error ? (
//                 <div className="flex min-h-[145px] items-center justify-center rounded-lg border border-dashed border-red-200 bg-white px-4 text-center text-sm text-red-500">
//                     {error}
//                 </div>
//             ) : comparison.length ? (
//                 <div className="flex flex-col gap-4">
//                     {comparison.map(
//                         (
//                             item,
//                             index
//                         ) => (
//                             <ComparisonRow
//                                 key={`${item?.subject ||
//                                     item?.level1_name ||
//                                     item?.section_name ||
//                                     "subject"
//                                     }-${index}`}
//                                 item={item}
//                             />
//                         )
//                     )}
//                 </div>
//             ) : (
//                 <div className="flex min-h-[145px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-4 text-center text-sm text-gray-500">
//                     Subject comparison data is not available yet.
//                 </div>
//             )}
//         </div>
//     )
// }
// const TimelineTooltip = ({
//     active,
//     payload,
//     platformLabel = "Platform",
// }) => {
//     if (
//         !active ||
//         !Array.isArray(payload) ||
//         !payload.length
//     ) {
//         return null
//     }

//     const item =
//         payload[0]?.payload || {}

//     return (
//         <div className="min-w-[190px] rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-lg">
//             <p className="mb-1 truncate text-xs font-semibold text-gray-800">
//                 {item.test_name ||
//                     "Assessment"}
//             </p>

//             {item.participated_date ? (
//                 <p className="mb-2 text-[10px] text-gray-400">
//                     {item.participated_date}
//                 </p>
//             ) : null}

//             <div className="space-y-1 text-[11px]">
//                 <div className="flex items-center justify-between gap-5">
//                     <span className="text-gray-500">
//                         My Performance
//                     </span>

//                     <span className="font-semibold text-blue-600">
//                         {formatPercentage(
//                             item.student
//                         )}
//                         %
//                     </span>
//                 </div>

//                 <div className="flex items-center justify-between gap-5">
//                     <span className="text-gray-500">
//                         {platformLabel}
//                     </span>

//                     <span className="font-semibold text-orange-500">
//                         {formatPercentage(
//                             item.platform
//                         )}
//                         %
//                     </span>
//                 </div>
//             </div>
//         </div>
//     )
// }
// const TimelineLegend = ({
//     platformLabel = "Platform Average",
// }) => (
//     <div className="flex items-center justify-center gap-5 pt-1 text-[11px] text-gray-500">
//         <div className="flex items-center gap-1.5">
//             <span className="h-[3px] w-5 rounded-full bg-blue-600" />
//             <span>
//                 My Performance
//             </span>
//         </div>

//         <div className="flex items-center gap-1.5">
//             <span className="h-[3px] w-5 rounded-full bg-orange-500" />
//             <span>
//                 {platformLabel}
//             </span>
//         </div>
//     </div>
// )
// const ScoreTrendXAxisTick = ({ x, y, payload, index, chartData = [] }) => {
//     const rotated = chartData.length > 3
//     const assessment = chartData[index]
//     const fullName = assessment?.full_label || payload?.value || "Assessment"

//     return (
//         <g transform={`translate(${x},${y})`}>
//             <g transform={rotated ? "rotate(-25)" : undefined}>
//                 <title>{fullName}</title>
//                 <text
//                     x={0}
//                     y={0}
//                     dy={16}
//                     textAnchor={rotated ? "end" : "middle"}
//                     fill="#374151"
//                     fontSize={12}
//                     fontWeight={600}
//                     style={{ cursor: "help", pointerEvents: "all" }}
//                 >
//                     {payload?.value || "Assessment"}
//                 </text>
//             </g>
//         </g>
//     )
// }

// const ScoreTrendPanel = ({
//     loading,
//     data,
//     error,
//     comparisonScope = "institute",
// }) => {
//     const platformLabel =
//         comparisonScope === "global"
//             ? "Global Average"
//             : "Institute Average"

//     const chartData = useMemo(
//         () => {
//             const rows =
//                 Array.isArray(data)
//                     ? data
//                     : Array.isArray(
//                         data?.timeline
//                     )
//                         ? data.timeline
//                         : Array.isArray(
//                             data?.data
//                         )
//                             ? data.data
//                             : []

//             return rows.map(
//                 (
//                     item,
//                     index
//                 ) => ({
//                     point_id: `${item?.test_id ||
//                         "test"
//                         }-${item?.schedule_id ||
//                         index
//                         }`,

//                     label:
//                         truncateText(
//                             item?.test_name ||
//                             `Test ${index +
//                             1
//                             }`,
//                             13
//                         ),

//                     full_label:
//                         item?.test_name ||
//                         `Test ${index +
//                         1
//                         }`,

//                     test_name:
//                         item?.test_name ||
//                         `Test ${index +
//                         1
//                         }`,

//                     test_id:
//                         item?.test_id,

//                     schedule_id:
//                         item?.schedule_id,

//                     student:
//                         parsePercentage(
//                             item?.student_performance ??
//                             item?.student_percentage
//                         ),

//                     platform:
//                         parsePercentage(
//                             item?.platform_percentage
//                         ),

//                     participated_at:
//                         item?.student_participated_at,

//                     participated_date:
//                         formatTimelineDate(
//                             item?.student_participated_at
//                         ),
//                 })
//             )
//         },
//         [data]
//     )

//     if (loading) {
//         return (
//             <ChartPanelSkeleton title="Score Trend" />
//         )
//     }

//     return (
//         <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-4 sm:p-5">
//             <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                 <div className="flex items-center gap-2">
//                     <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gray-400 text-gray-500">
//                         <FiTrendingUp className="text-[11px]" />
//                     </span>

//                     <h3 className="text-[13px] font-semibold text-gray-700">
//                         Score Trend
//                     </h3>
//                 </div>

//                 {chartData.length ? (
//                     <span className="text-[10px] text-gray-400">
//                         {chartData.length} graded{" "}
//                         {chartData.length ===
//                             1
//                             ? "assessment"
//                             : "assessments"}
//                     </span>
//                 ) : null}
//             </div>

//             {error ? (
//                 <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-red-200 bg-white px-4 text-center text-sm text-red-500">
//                     {error}
//                 </div>
//             ) : chartData.length ? (
//                 <div className="w-full min-w-0 overflow-x-auto pb-1">
//                     <div className="h-[290px]" style={{ minWidth: `${Math.max(380, chartData.length * 96)}px` }}>
//                         <ResponsiveContainer
//                             width="100%"
//                             height="100%"
//                         >
//                             <LineChart
//                                 data={
//                                     chartData
//                                 }
//                                 margin={{
//                                     top: 15,
//                                     right: 22,
//                                     left: 4,
//                                     bottom: 26,
//                                 }}
//                             >
//                                 <CartesianGrid
//                                     strokeDasharray="4 5"
//                                     vertical
//                                     horizontal
//                                     stroke="#e5e7eb"
//                                 />

//                                 <XAxis
//                                     dataKey="label"
//                                     padding={{ left: 38, right: 38 }}
//                                     tickMargin={12}
//                                     tick={<ScoreTrendXAxisTick chartData={chartData} />}
//                                     tickLine={false}
//                                     axisLine={{
//                                         stroke: "#d1d5db",
//                                     }}
//                                     interval={0}
//                                     height={
//                                         chartData.length >
//                                             3
//                                             ? 64
//                                             : 42
//                                     }
//                                 />

//                                 <YAxis
//                                     domain={[
//                                         0,
//                                         100,
//                                     ]}
//                                     ticks={[
//                                         0,
//                                         20,
//                                         40,
//                                         60,
//                                         80,
//                                         100,
//                                     ]}
//                                     tickFormatter={(
//                                         value
//                                     ) =>
//                                         `${value}%`
//                                     }
//                                     tick={{
//                                         fill: "#9ca3af",
//                                         fontSize: 10,
//                                     }}
//                                     tickLine={false}
//                                     axisLine={false}
//                                     width={46}
//                                 />

//                                 <Tooltip
//                                     content={
//                                         <TimelineTooltip
//                                             platformLabel={
//                                                 platformLabel
//                                             }
//                                         />
//                                     }
//                                     cursor={{
//                                         stroke: "#9ca3af",
//                                         strokeWidth: 1,
//                                         strokeDasharray:
//                                             "5 5",
//                                     }}
//                                 />

//                                 <Legend
//                                     content={
//                                         <TimelineLegend
//                                             platformLabel={
//                                                 platformLabel
//                                             }
//                                         />
//                                     }
//                                 />

//                                 <Line
//                                     type="monotone"
//                                     dataKey="student"
//                                     name="My Performance"
//                                     stroke="#2563eb"
//                                     strokeWidth={3}
//                                     dot={{
//                                         r: 4,
//                                         fill: "#2563eb",
//                                         stroke: "#ffffff",
//                                         strokeWidth:
//                                             2,
//                                     }}
//                                     activeDot={{
//                                         r: 6,
//                                         fill: "#2563eb",
//                                         stroke: "#ffffff",
//                                         strokeWidth:
//                                             2,
//                                     }}
//                                     connectNulls
//                                 />

//                                 <Line
//                                     type="monotone"
//                                     dataKey="platform"
//                                     name={
//                                         platformLabel
//                                     }
//                                     stroke="#f97316"
//                                     strokeWidth={3}
//                                     dot={{
//                                         r: 4,
//                                         fill: "#f97316",
//                                         stroke: "#ffffff",
//                                         strokeWidth:
//                                             2,
//                                     }}
//                                     activeDot={{
//                                         r: 6,
//                                         fill: "#f97316",
//                                         stroke: "#ffffff",
//                                         strokeWidth:
//                                             2,
//                                     }}
//                                     connectNulls
//                                 />
//                             </LineChart>
//                         </ResponsiveContainer>
//                     </div>
//                 </div>
//             ) : (
//                 <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-4 text-center text-sm text-gray-500">
//                     Performance timeline data is not available yet.
//                 </div>
//             )}
//         </div>
//     )
// }
// const SubjectDetailSkeleton = () => (
//     <div className="grid gap-4 p-4 lg:grid-cols-2">
//         <Shimmer className="h-[210px] w-full" />
//         <Shimmer className="h-[210px] w-full" />
//     </div>
// )

// const SubjectTrendTooltip = ({
//     active,
//     payload,
//     platformLabel = "Platform",
// }) => {
//     if (
//         !active ||
//         !payload?.length
//     ) {
//         return null
//     }

//     const item =
//         payload[0]?.payload || {}

//     return (
//         <div className="rounded-lg border border-gray-200 bg-white p-3 text-xs shadow-lg">
//             <div className="mb-2 max-w-[190px] truncate font-semibold text-gray-800">
//                 {item.fullName}
//             </div>

//             <div className="text-blue-600">
//                 My score:{" "}
//                 {formatPercentage(
//                     item.student
//                 )}
//                 %
//             </div>

//             <div className="text-orange-500">
//                 {platformLabel}:{" "}
//                 {formatPercentage(
//                     item.platform
//                 )}
//                 %
//             </div>
//         </div>
//     )
// }
// const MetricBox = ({ title, value, caption }) => (
//     <div className="flex aspect-square min-w-0 flex-col justify-between self-start rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-3.5">
//         <div className="flex min-w-0 items-center gap-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap">
//             <FiTarget className="shrink-0" />
//             <span className="truncate" title={title}>{title}</span>
//         </div>
//         <div className="whitespace-nowrap text-[clamp(15px,1.7vw,23px)] font-bold leading-none tracking-tight text-gray-900" title={String(value)}>
//             {value}
//         </div>
//         <div className="truncate whitespace-nowrap text-[9px] text-gray-500" title={caption}>
//             {caption}
//         </div>
//     </div>
// )

// const SubjectExpandedContent = ({
//     subject,
//     response,
//     loading,
//     error,
//     comparisonScope = "institute",
// }) => {
//     const platformLabel =
//         comparisonScope === "global"
//             ? "Global"
//             : "Institute"

//     const responsePayload =
//         useMemo(
//             () =>
//                 normalizeResponse(
//                     response
//                 ),
//             [response]
//         )

//     const subjectName =
//         String(
//             subject?.subject_name ||
//             subject?.name ||
//             responsePayload?.subject ||
//             ""
//         ).trim()

//     const isCodingSubject =
//         subject?.is_coding === true ||
//         normalizeText(subjectName) ===
//         "coding" ||
//         responsePayload?.is_coding ===
//         true ||
//         normalizeText(
//             responsePayload?.subject
//         ) === "coding"

//     /*
//      * Coding remarks returned from:
//      *
//      * student_institute_coding_remarks
//      *
//      * Expected API format:
//      *
//      * coding_remarks: [
//      *     "...",
//      *     "...",
//      *     "..."
//      * ]
//      *
//      * No artificial limit is applied.
//      */
//     const codingRemarks =
//         useMemo(() => {
//             if (!isCodingSubject) {
//                 return []
//             }

//             const rawRemarks =
//                 responsePayload
//                     ?.coding_remarks

//             if (
//                 Array.isArray(
//                     rawRemarks
//                 )
//             ) {
//                 return rawRemarks
//                     .map(
//                         (remark) =>
//                             String(
//                                 remark ??
//                                 ""
//                             ).trim()
//                     )
//                     .filter(Boolean)
//             }

//             /*
//              * Defensive fallback in case an older API
//              * accidentally returns the JSON as a string.
//              */
//             if (
//                 typeof rawRemarks ===
//                 "string" &&
//                 rawRemarks.trim()
//             ) {
//                 try {
//                     const parsed =
//                         JSON.parse(
//                             rawRemarks
//                         )

//                     if (
//                         Array.isArray(
//                             parsed
//                         )
//                     ) {
//                         return parsed
//                             .map(
//                                 (
//                                     remark
//                                 ) =>
//                                     String(
//                                         remark ??
//                                         ""
//                                     ).trim()
//                             )
//                             .filter(
//                                 Boolean
//                             )
//                     }

//                     if (
//                         Array.isArray(
//                             parsed
//                                 ?.summary
//                         )
//                     ) {
//                         return parsed
//                             .summary
//                             .map(
//                                 (
//                                     remark
//                                 ) =>
//                                     String(
//                                         remark ??
//                                         ""
//                                     ).trim()
//                             )
//                             .filter(
//                                 Boolean
//                             )
//                     }
//                 } catch (
//                 parseError
//                 ) {
//                     console.warn(
//                         "Failed to parse coding remarks:",
//                         parseError
//                     )
//                 }
//             }

//             return []
//         }, [
//             isCodingSubject,
//             responsePayload,
//         ])

//     const performance =
//         useMemo(() => {
//             return Array.isArray(
//                 responsePayload?.performance
//             )
//                 ? responsePayload.performance
//                 : Array.isArray(
//                     responsePayload
//                 )
//                     ? responsePayload
//                     : []
//         }, [
//             responsePayload,
//         ])

//     const chartData =
//         useMemo(
//             () =>
//                 performance.map(
//                     (
//                         item,
//                         index
//                     ) => ({
//                         label:
//                             `A${index + 1}`,

//                         fullName:
//                             item?.test_name ||
//                             `Assessment ${index + 1}`,

//                         student:
//                             parsePercentage(
//                                 item
//                                     ?.student_percentage
//                             ),

//                         platform:
//                             parsePercentage(
//                                 item
//                                     ?.platform_percentage
//                             ),
//                     })
//                 ),
//             [
//                 performance,
//             ]
//         )

//     const best =
//         useMemo(
//             () =>
//                 performance.reduce(
//                     (
//                         current,
//                         item
//                     ) => {
//                         if (!current) {
//                             return item
//                         }

//                         return parsePercentage(
//                             item
//                                 ?.student_percentage
//                         ) >
//                             parsePercentage(
//                                 current
//                                     ?.student_percentage
//                             )
//                             ? item
//                             : current
//                     },
//                     null
//                 ),
//             [
//                 performance,
//             ]
//         )

//     const bestStudent =
//         parsePercentage(
//             best?.student_percentage
//         )

//     const bestPlatform =
//         parsePercentage(
//             best?.platform_percentage
//         )

//     const bestDifference =
//         roundToTwoDecimals(
//             bestStudent -
//             bestPlatform
//         )

//     const trendValue =
//         useMemo(() => {
//             const rawTrend =
//                 responsePayload
//                     ?.trend ??
//                 responsePayload
//                     ?.trend_value ??
//                 responsePayload
//                     ?.score_trend ??
//                 best?.trend ??
//                 best?.trend_value ??
//                 null

//             const extracted =
//                 rawTrend &&
//                     typeof rawTrend ===
//                     "object"
//                     ? rawTrend.value ??
//                     rawTrend.points ??
//                     null
//                     : rawTrend

//             if (
//                 extracted ===
//                 null ||
//                 extracted ===
//                 undefined ||
//                 extracted ===
//                 ""
//             ) {
//                 return "N/A"
//             }

//             if (
//                 typeof extracted ===
//                 "number"
//             ) {
//                 return `${extracted > 0
//                     ? "+"
//                     : ""
//                     }${formatPercentage(
//                         extracted
//                     )}pts`
//             }

//             return String(
//                 extracted
//             )
//         }, [
//             responsePayload,
//             best,
//         ])

//     /*
//      * Exam-wise subject performance.
//      *
//      * One entry per exam/test in `performance`. Each exam gets its own
//      * grouped bar chart (Student vs Platform/Global):
//      *   - when the exam has `sub_analysis` rows, every sub-area of the
//      *     subject is shown as a separate bar group;
//      *   - otherwise the subject itself (exam-level percentages) is shown
//      *     as a single bar group.
//      * Percentages come straight from the API; marks/total_marks are only
//      * used as a fallback when a percentage is missing.
//      */
//     const examWiseCharts =
//         useMemo(() => {
//             const fallbackSubjectName =
//                 String(
//                     responsePayload?.subject ||
//                     subjectName ||
//                     "Subject"
//                 ).trim() || "Subject"

//             return performance
//                 .filter(
//                     (test) =>
//                         test &&
//                         typeof test ===
//                         "object"
//                 )
//                 .map(
//                     (
//                         test,
//                         index
//                     ) => {
//                         const subAnalysis =
//                             Array.isArray(
//                                 test?.sub_analysis
//                             )
//                                 ? test.sub_analysis
//                                 : []

//                         const buildRow = (
//                             label,
//                             source
//                         ) => {
//                             const student =
//                                 resolvePercentage(
//                                     source?.student_percentage,
//                                     source?.student_marks_obtained,
//                                     source?.total_marks
//                                 )

//                             const platform =
//                                 resolvePercentage(
//                                     source?.platform_percentage,
//                                     source?.platform_average_marks,
//                                     source?.total_marks
//                                 )

//                             const providedDifference =
//                                 readMetric(
//                                     source?.difference
//                                 )

//                             return {
//                                 subject:
//                                     label,

//                                 student,

//                                 platform,

//                                 difference:
//                                     providedDifference !==
//                                         null
//                                         ? roundToTwoDecimals(
//                                             providedDifference
//                                         )
//                                         : roundToTwoDecimals(
//                                             student -
//                                             platform
//                                         ),
//                             }
//                         }

//                         const rows =
//                             subAnalysis.length
//                                 ? subAnalysis.map(
//                                     (
//                                         row,
//                                         rowIndex
//                                     ) =>
//                                         buildRow(
//                                             String(
//                                                 row?.secondary_subject ||
//                                                 row?.level2_name ||
//                                                 `Sub-area ${rowIndex +
//                                                 1
//                                                 }`
//                                             ).trim() ||
//                                             `Sub-area ${rowIndex +
//                                             1
//                                             }`,
//                                             row
//                                         )
//                                 )
//                                 : [
//                                     buildRow(
//                                         fallbackSubjectName,
//                                         test
//                                     ),
//                                 ]

//                         const maximumLabelLines =
//                             Math.max(
//                                 1,
//                                 ...rows.map(
//                                     (
//                                         row
//                                     ) =>
//                                         splitSubjectLabelIntoLines(
//                                             row.subject,
//                                             15
//                                         )
//                                             .length
//                                 )
//                             )

//                         return {
//                             key: `${test?.test_id ??
//                                 test?.exam_id ??
//                                 "test"
//                                 }-${test?.schedule_id ??
//                                 index
//                                 }`,

//                             testName:
//                                 test?.test_name ||
//                                 `Assessment ${index +
//                                 1
//                                 }`,

//                             participatedDate:
//                                 formatTimelineDate(
//                                     test?.participated_at
//                                 ),

//                             data: rows,

//                             maximumLabelLines,
//                         }
//                     }
//                 )
//         }, [
//             performance,
//             responsePayload,
//             subjectName,
//         ])

//     const combinedSubAreaChartData =
//         useMemo(() => {
//             return examWiseCharts.flatMap((exam) =>
//                 exam.data.map((row, rowIndex) => ({
//                     ...row,
//                     testName: exam.testName,
//                     testLabel: truncateText(exam.testName, 12),
//                     testFullName: exam.testName,
//                     subjectLabel: row.subject,
//                     pointKey: `${exam.key}-${rowIndex}`,
//                 }))
//             )
//         }, [examWiseCharts])

//     const subAreaTestGroups =
//         useMemo(() => {
//             let startIndex = 0

//             return examWiseCharts.map((exam) => {
//                 const count = Math.max(1, exam.data.length)
//                 const group = {
//                     key: exam.key,
//                     testName: exam.testName,
//                     startIndex,
//                     count,
//                 }

//                 startIndex += count
//                 return group
//             })
//         }, [examWiseCharts])

//     if (loading) {
//         return (
//             <SubjectDetailSkeleton />
//         )
//     }

//     if (error) {
//         return (
//             <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
//                 {error}
//             </div>
//         )
//     }

//     if (!performance.length) {
//         return (
//             <div className="m-4 rounded-lg border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
//                 No published assessment performance is available for this subject.
//             </div>
//         )
//     }

//     return (
//         <div className="border-t border-gray-100 p-4">
//             {/*
//              * Local scrollbar styling.
//              *
//              * Works without requiring Tailwind scrollbar plugin.
//              */}
//             <style>{`
//                 .coding-remarks-scroll {
//                     scrollbar-width: thin;
//                     scrollbar-color: #cbd5e1 transparent;
//                 }

//                 .coding-remarks-scroll::-webkit-scrollbar {
//                     width: 5px;
//                 }

//                 .coding-remarks-scroll::-webkit-scrollbar-track {
//                     background: transparent;
//                 }

//                 .coding-remarks-scroll::-webkit-scrollbar-thumb {
//                     background-color: #cbd5e1;
//                     border-radius: 999px;
//                 }

//                 .coding-remarks-scroll::-webkit-scrollbar-thumb:hover {
//                     background-color: #94a3b8;
//                 }
//             `}</style>

//             <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
//                 <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
//                     <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-600">
//                         <FiTrendingUp />

//                         Score Trend Across Assessments
//                     </div>

//                     <div className="h-[220px] min-w-0">
//                         <ResponsiveContainer
//                             width="100%"
//                             height="100%"
//                         >
//                             <LineChart
//                                 data={
//                                     chartData
//                                 }
//                                 margin={{
//                                     top: 10,
//                                     right: 25,
//                                     left: 0,
//                                     bottom: 15,
//                                 }}
//                             >
//                                 <CartesianGrid
//                                     vertical={
//                                         false
//                                     }
//                                     stroke="#d1d5db"
//                                 />

//                                 <XAxis
//                                     dataKey="label"
//                                     padding={{ left: 30, right: 30 }}
//                                     interval={0}
//                                     height={48}
//                                     tickMargin={12}
//                                     tick={{
//                                         fill: "#374151",
//                                         fontSize: 12,
//                                         fontWeight: 600,
//                                     }}
//                                     tickLine={false}
//                                     axisLine={{ stroke: "#9ca3af" }}
//                                 />

//                                 <YAxis
//                                     domain={[
//                                         0,
//                                         100,
//                                     ]}
//                                     hide
//                                 />

//                                 <Tooltip
//                                     content={
//                                         <SubjectTrendTooltip
//                                             platformLabel={
//                                                 platformLabel
//                                             }
//                                         />
//                                     }
//                                 />

//                                 <Line
//                                     type="monotone"
//                                     dataKey="student"
//                                     stroke="#2563eb"
//                                     strokeWidth={
//                                         2.5
//                                     }
//                                     dot={{
//                                         r: 4,
//                                         fill:
//                                             "#2563eb",
//                                     }}
//                                 />

//                                 <Line
//                                     type="monotone"
//                                     dataKey="platform"
//                                     stroke="#f59e0b"
//                                     strokeWidth={
//                                         2
//                                     }
//                                     strokeDasharray="5 4"
//                                     dot={
//                                         false
//                                     }
//                                 />
//                             </LineChart>
//                         </ResponsiveContainer>
//                     </div>
//                 </div>

//                 {examWiseCharts.length ? (
//                     <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
//                         <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//                             <div className="flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-600">
//                                 <FiBarChart2 />
//                                 Sub Area Breakdown Per Test
//                             </div>

//                             <ComparisonLegend
//                                 platformLabel={
//                                     comparisonScope ===
//                                         "global"
//                                         ? "Global Avg"
//                                         : "Institute Avg"
//                                 }
//                             />
//                         </div>

//                         {combinedSubAreaChartData.length ? (
//                             <div className="w-full overflow-x-auto pb-1">
//                                 <div
//                                     className="h-[340px]"
//                                     style={{
//                                         minWidth: `${Math.max(520, combinedSubAreaChartData.length * 92)}px`,
//                                     }}
//                                 >
//                                     <div
//                                         className="mb-1 grid items-stretch"
//                                         style={{
//                                             gridTemplateColumns: `repeat(${combinedSubAreaChartData.length}, minmax(0, 1fr))`,
//                                             paddingLeft: "40px",
//                                             paddingRight: "12px",
//                                         }}
//                                     >
//                                         {subAreaTestGroups.map((group) => (
//                                             <div
//                                                 key={group.key}
//                                                 className="border-b border-gray-200 px-2 pb-1 text-center"
//                                                 style={{
//                                                     gridColumn: `span ${group.count} / span ${group.count}`,
//                                                 }}
//                                             >
//                                                 <div className="truncate text-[10px] font-semibold text-gray-600">
//                                                     {group.testName}
//                                                 </div>
//                                             </div>
//                                         ))}
//                                     </div>

//                                     <div className="h-[295px]">
//                                         <ResponsiveContainer
//                                             width="100%"
//                                             height="100%"
//                                         >
//                                             <BarChart
//                                                 data={combinedSubAreaChartData}
//                                                 barCategoryGap="24%"
//                                                 barGap={3}
//                                                 margin={{
//                                                     top: 8,
//                                                     right: 12,
//                                                     left: -8,
//                                                     bottom: 12,
//                                                 }}
//                                             >
//                                                 <CartesianGrid
//                                                     strokeDasharray="4 5"
//                                                     vertical={false}
//                                                     stroke="#e5e7eb"
//                                                 />

//                                                 <XAxis
//                                                     dataKey="subjectLabel"
//                                                     interval={0}
//                                                     height={62}
//                                                     tickMargin={8}
//                                                     tick={
//                                                         <CombinedSubAreaXAxisTick />
//                                                     }
//                                                     tickLine={false}
//                                                     axisLine={{
//                                                         stroke: "#d1d5db",
//                                                     }}
//                                                 />

//                                                 <YAxis
//                                                     domain={[0, 100]}
//                                                     ticks={[
//                                                         0,
//                                                         25,
//                                                         50,
//                                                         75,
//                                                         100,
//                                                     ]}
//                                                     tickFormatter={(value) =>
//                                                         `${value}%`
//                                                     }
//                                                     tick={{
//                                                         fill: "#9ca3af",
//                                                         fontSize: 9,
//                                                     }}
//                                                     tickLine={false}
//                                                     axisLine={false}
//                                                     width={40}
//                                                 />

//                                                 <Tooltip
//                                                     content={
//                                                         <AssessmentGroupedTooltip
//                                                             platformLabel={
//                                                                 comparisonScope ===
//                                                                     "global"
//                                                                     ? "Global Average"
//                                                                     : "Institute Average"
//                                                             }
//                                                         />
//                                                     }
//                                                     cursor={{
//                                                         fill: "#f9fafb",
//                                                     }}
//                                                 />

//                                                 <Bar
//                                                     dataKey="student"
//                                                     name="My Performance"
//                                                     fill="#2563eb"
//                                                     radius={[4, 4, 0, 0]}
//                                                     maxBarSize={26}
//                                                     animationDuration={550}
//                                                 />

//                                                 <Bar
//                                                     dataKey="platform"
//                                                     name={
//                                                         comparisonScope ===
//                                                             "global"
//                                                             ? "Global Average"
//                                                             : "Institute Average"
//                                                     }
//                                                     fill="#f97316"
//                                                     radius={[4, 4, 0, 0]}
//                                                     maxBarSize={26}
//                                                     animationDuration={550}
//                                                 />
//                                             </BarChart>
//                                         </ResponsiveContainer>
//                                     </div>
//                                 </div>
//                             </div>
//                         ) : (
//                             <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-4 text-center text-sm text-gray-500">
//                                 Sub-area performance data is not available yet.
//                             </div>
//                         )}
//                     </div>
//                 ) : null}
//             </div>

//             <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
//                 <div className="grid min-w-0 grid-cols-3 items-start gap-2 sm:gap-3">
//                     <MetricBox
//                         title="Best Score"
//                         value={`${formatPercentage(
//                             bestStudent
//                         )}%`}
//                         caption={
//                             best
//                                 ?.test_name ||
//                             "Assessment"
//                         }
//                     />

//                     <MetricBox
//                         title="Vs Platform"
//                         value={`${bestDifference >=
//                             0
//                             ? "+"
//                             : ""
//                             }${formatPercentage(
//                                 bestDifference
//                             )}%`}
//                         caption={
//                             bestDifference >=
//                                 0
//                                 ? "Above Avg"
//                                 : "Below Avg"
//                         }
//                     />

//                     <MetricBox
//                         title="Trend"
//                         value={
//                             trendValue
//                         }
//                         caption={
//                             trendValue ===
//                                 "N/A"
//                                 ? "Across assessments (Latest test vs Previous test)"
//                                 : "Across assessments (Latest test vs Previous test)"
//                         }
//                     />
//                 </div>

//                 {/*
//                  * CODING:
//                  *
//                  * Show every coding remark received from API.
//                  *
//                  * NON-CODING:
//                  *
//                  * Preserve the old static Notes panel exactly.
//                  */}
//                 {isCodingSubject ? (
//                     <div className="flex min-h-0 flex-col rounded-xl border border-blue-300 bg-blue-50 p-4">
//                         <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
//                             <div className="flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-700">
//                                 <FiInfo />

//                                 Coding Insights
//                             </div>

//                             {codingRemarks.length ? (
//                                 <span className="rounded-full border border-blue-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-blue-600">
//                                     {
//                                         codingRemarks.length
//                                     }{" "}
//                                     {codingRemarks.length ===
//                                         1
//                                         ? "point"
//                                         : "points"}
//                                 </span>
//                             ) : null}
//                         </div>

//                         {codingRemarks.length ? (
//                             <div
//                                 className="coding-remarks-scroll max-h-[180px] min-h-0 overflow-y-auto overscroll-contain pr-2"
//                             >
//                                 <ol className="space-y-3">
//                                     {codingRemarks.map(
//                                         (
//                                             remark,
//                                             index
//                                         ) => (
//                                             <li
//                                                 key={`coding-remark-${index}`}
//                                                 className="flex items-start gap-2.5"
//                                             >
//                                                 <span className="mt-[1px] flex h-5 min-h-5 w-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
//                                                     {
//                                                         index +
//                                                         1
//                                                     }
//                                                 </span>

//                                                 <span className="min-w-0 break-words text-[11px] leading-[17px] text-gray-600">
//                                                     {
//                                                         remark
//                                                     }
//                                                 </span>
//                                             </li>
//                                         )
//                                     )}
//                                 </ol>
//                             </div>
//                         ) : (
//                             <div className="flex min-h-[82px] items-center justify-center rounded-lg border border-dashed border-blue-200 bg-white/60 px-4 text-center text-[11px] leading-5 text-gray-500">
//                                 Coding insights are not available yet.
//                             </div>
//                         )}
//                     </div>
//                 ) : (
//                     <div className="rounded-xl border border-blue-300 bg-blue-50 p-4">
//                         <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-700">
//                             <FiInfo />

//                             Notes
//                         </div>

//                         <ol className="space-y-3 text-[11px] leading-4 text-gray-600">
//                             <li className="flex gap-2">
//                                 <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
//                                     1
//                                 </span>

//                                 <span>
//                                     Your scores show your performance only in this subject across assessments whose results have been published.
//                                 </span>
//                             </li>

//                             <li className="flex gap-2">
//                                 <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
//                                     2
//                                 </span>

//                                 <span>
//                                     {comparisonScope ===
//                                         "global"
//                                         ? "The global score represents the same-passing-year benchmark across contributing institutes for this subject."
//                                         : "The institute score represents the same-passing-year average for this subject within your selected institute."}
//                                 </span>
//                             </li>

//                             <li className="flex gap-2">
//                                 <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
//                                     3
//                                 </span>

//                                 <span>
//                                     Use the exam-wise subject performance charts to identify topics that may benefit from additional practice.
//                                 </span>
//                             </li>
//                         </ol>
//                     </div>
//                 )}
//             </div>
//         </div>
//     )
// }

// const SubjectAreasAccordion = ({
//     instituteId,
//     comparisonScope = "institute",
//     globalSubjectNames = [],
// }) => {
//     const [
//         subjects,
//         setSubjects,
//     ] = useState([])

//     const [
//         openSubject,
//         setOpenSubject,
//     ] = useState(null)

//     const [
//         details,
//         setDetails,
//     ] = useState({})

//     const [
//         loading,
//         setLoading,
//     ] = useState(true)

//     const [
//         error,
//         setError,
//     ] = useState(null)

//     useEffect(() => {
//         setOpenSubject(null)
//         setDetails({})
//     }, [
//         comparisonScope,
//         instituteId,
//     ])

//     useEffect(() => {
//         let active = true

//         if (!instituteId) {
//             return undefined
//         }

//         const loadSubjects =
//             async () => {
//                 try {
//                     setLoading(
//                         true
//                     )

//                     setError(null)

//                     const response =
//                         await fetchNonCodingSubjects(
//                             instituteId
//                         )

//                     const payload =
//                         normalizeResponse(
//                             response
//                         )

//                     const rows =
//                         Array.isArray(
//                             payload
//                         )
//                             ? payload
//                             : Array.isArray(
//                                 payload?.subjects
//                             )
//                                 ? payload.subjects
//                                 : Array.isArray(
//                                     payload?.data
//                                 )
//                                     ? payload.data
//                                     : []

//                     if (!active) {
//                         return
//                     }

//                     setSubjects([
//                         {
//                             subject_id:
//                                 "coding",
//                             subject_name:
//                                 "Coding",
//                             level_2_count:
//                                 0,
//                             is_coding:
//                                 true,
//                         },
//                         ...rows.filter(
//                             (row) =>
//                                 String(
//                                     row?.subject_name ||
//                                     row?.name ||
//                                     ""
//                                 )
//                                     .trim()
//                                     .toLowerCase() !==
//                                 "coding"
//                         ),
//                     ])
//                 } catch (
//                 requestError
//                 ) {
//                     if (active) {
//                         setError(
//                             requestError?.message ||
//                             "Subjects could not be loaded."
//                         )
//                     }
//                 } finally {
//                     if (active) {
//                         setLoading(
//                             false
//                         )
//                     }
//                 }
//             }

//         loadSubjects()

//         return () => {
//             active = false
//         }
//     }, [instituteId])

//     const displayedSubjects =
//         useMemo(() => {
//             if (
//                 comparisonScope !== "global" ||
//                 !Array.isArray(
//                     globalSubjectNames
//                 ) ||
//                 !globalSubjectNames.length
//             ) {
//                 return subjects
//             }

//             const subjectMap =
//                 new Map()

//             for (
//                 const subject of
//                 subjects
//             ) {
//                 const name =
//                     String(
//                         subject?.subject_name ||
//                         subject?.name ||
//                         ""
//                     ).trim()

//                 if (!name) {
//                     continue
//                 }

//                 subjectMap.set(
//                     normalizeText(name),
//                     subject
//                 )
//             }

//             for (
//                 const globalSubjectName of
//                 globalSubjectNames
//             ) {
//                 const name =
//                     String(
//                         globalSubjectName ||
//                         ""
//                     ).trim()

//                 if (!name) {
//                     continue
//                 }

//                 const key =
//                     normalizeText(name)

//                 if (
//                     subjectMap.has(
//                         key
//                     )
//                 ) {
//                     continue
//                 }

//                 subjectMap.set(
//                     key,
//                     {
//                         subject_id:
//                             `global-${key}`,

//                         subject_name:
//                             name,

//                         level_2_count:
//                             0,

//                         is_coding:
//                             key ===
//                             "coding",
//                     }
//                 )
//             }

//             return Array.from(
//                 subjectMap.values()
//             )
//         }, [
//             subjects,
//             comparisonScope,
//             globalSubjectNames,
//         ])

//     const toggleSubject =
//         async (subject) => {
//             const name =
//                 subject?.subject_name ||
//                 subject?.name

//             if (
//                 openSubject === name
//             ) {
//                 setOpenSubject(
//                     null
//                 )

//                 return
//             }

//             setOpenSubject(
//                 name
//             )

//             if (
//                 details[name]
//             ) {
//                 return
//             }

//             setDetails(
//                 (previous) => ({
//                     ...previous,

//                     [name]: {
//                         loading:
//                             true,

//                         data: null,

//                         error: null,
//                     },
//                 })
//             )

//             try {
//                 const response =
//                     comparisonScope === "global"
//                         ? await fetchStudentGlobalSubjectPerformance(
//                             name
//                         )
//                         : await fetchStudentSubjectPerformance(
//                             instituteId,
//                             name
//                         )

//                 setDetails(
//                     (previous) => ({
//                         ...previous,

//                         [name]: {
//                             loading:
//                                 false,

//                             data:
//                                 response,

//                             error:
//                                 null,
//                         },
//                     })
//                 )
//             } catch (
//             requestError
//             ) {
//                 setDetails(
//                     (previous) => ({
//                         ...previous,

//                         [name]: {
//                             loading:
//                                 false,

//                             data: null,

//                             error:
//                                 requestError?.message ||
//                                 "Subject performance could not be loaded.",
//                         },
//                     })
//                 )
//             }
//         }

//     if (loading) {
//         return (
//             <div className="space-y-3">
//                 {[1, 2, 3].map(
//                     (item) => (
//                         <Shimmer
//                             key={
//                                 item
//                             }
//                             className="h-[72px] w-full"
//                         />
//                     )
//                 )}
//             </div>
//         )
//     }

//     if (error) {
//         return (
//             <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
//                 {error}
//             </div>
//         )
//     }

//     return (
//         <div className="space-y-3">
//             {displayedSubjects.map(
//                 (
//                     subject,
//                     index
//                 ) => {
//                     const name =
//                         subject?.subject_name ||
//                         subject?.name ||
//                         "Subject"

//                     const expanded =
//                         openSubject ===
//                         name

//                     const detail =
//                         details[name] ||
//                         {}

//                     return (
//                         <article
//                             key={
//                                 subject?.subject_id ||
//                                 subject?.id ||
//                                 name
//                             }
//                             className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
//                         >
//                             <button
//                                 type="button"
//                                 onClick={() =>
//                                     toggleSubject(
//                                         subject
//                                     )
//                                 }
//                                 aria-expanded={
//                                     expanded
//                                 }
//                                 className="flex w-full items-center justify-between gap-4 p-4 text-left"
//                             >
//                                 <div className="flex min-w-0 items-center gap-3">
//                                     <span
//                                         className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${index %
//                                             3 ===
//                                             0
//                                             ? "bg-emerald-50 text-emerald-500"
//                                             : index %
//                                                 3 ===
//                                                 1
//                                                 ? "bg-purple-50 text-purple-500"
//                                                 : "bg-gray-100 text-gray-500"
//                                             }`}
//                                     >
//                                         <FiEdit3 />
//                                     </span>

//                                     <div className="min-w-0">
//                                         <h3 className="truncate text-[13px] font-bold uppercase text-gray-700">
//                                             {name}
//                                         </h3>

//                                         <p className="mt-0.5 text-[10px] text-gray-500">
//                                             {detail?.data?.performance?.length !== undefined
//                                                 ? `${detail.data.performance.length} assessments`
//                                                 : "Assessment count unavailable"}
//                                             {subject?.is_coding
//                                                 ? ""
//                                                 : ` · ${normalizeNumber(
//                                                     subject?.level_2_count,
//                                                     0
//                                                 )} sub-areas`}
//                                         </p>
//                                     </div>
//                                 </div>

//                                 <div className="flex shrink-0 items-center gap-4">
//                                     <ComparisonLegend
//                                         platformLabel={
//                                             comparisonScope === "global"
//                                                 ? "Global Avg"
//                                                 : "Institute Avg"
//                                         }
//                                     />

//                                     <FiChevronDown
//                                         className={`text-gray-400 transition-transform duration-300 ${expanded
//                                             ? "rotate-180"
//                                             : ""
//                                             }`}
//                                     />
//                                 </div>
//                             </button>

//                             <div
//                                 className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${expanded
//                                     ? "grid-rows-[1fr] opacity-100"
//                                     : "grid-rows-[0fr] opacity-0"
//                                     }`}
//                             >
//                                 <div className="min-h-0 overflow-hidden">
//                                     {expanded ? (
//                                         <SubjectExpandedContent
//                                             subject={
//                                                 subject
//                                             }
//                                             response={
//                                                 detail.data
//                                             }
//                                             loading={
//                                                 detail.loading
//                                             }
//                                             error={
//                                                 detail.error
//                                             }
//                                             comparisonScope={
//                                                 comparisonScope
//                                             }
//                                         />
//                                     ) : null}
//                                 </div>
//                             </div>
//                         </article>
//                     )
//                 }
//             )}
//         </div>
//     )
// }

// const AssessmentTimelineSkeleton =
//     () => (
//         <div className="space-y-3">
//             {[1, 2, 3].map(
//                 (item) => (
//                     <Shimmer
//                         key={item}
//                         className="h-[128px] w-full rounded-xl"
//                     />
//                 )
//             )}
//         </div>
//     )

// const AssessmentExamPerformanceSkeleton =
//     () => (
//         <div className="border-t border-gray-100 bg-gray-50/60 p-4">
//             <div className="rounded-xl border border-gray-100 bg-white p-4">
//                 <Shimmer className="mb-4 h-4 w-[220px]" />
//                 <Shimmer className="h-[270px] w-full rounded-xl" />
//             </div>
//         </div>
//     )

// const splitSubjectLabelIntoLines = (
//     value,
//     maxCharactersPerLine = 15
// ) => {
//     const text =
//         String(
//             value || "Subject"
//         ).trim() || "Subject"

//     const words =
//         text
//             .split(/\s+/)
//             .filter(Boolean)

//     const expandedWords = []

//     for (
//         const word of words
//     ) {
//         if (
//             word.length <=
//             maxCharactersPerLine
//         ) {
//             expandedWords.push(
//                 word
//             )

//             continue
//         }

//         for (
//             let index = 0;
//             index <
//             word.length;
//             index +=
//             maxCharactersPerLine
//         ) {
//             expandedWords.push(
//                 word.slice(
//                     index,
//                     index +
//                     maxCharactersPerLine
//                 )
//             )
//         }
//     }

//     const lines = []
//     let currentLine = ""

//     for (
//         const word of
//         expandedWords
//     ) {
//         const candidate =
//             currentLine
//                 ? `${currentLine} ${word}`
//                 : word

//         if (
//             candidate.length <=
//             maxCharactersPerLine
//         ) {
//             currentLine =
//                 candidate

//             continue
//         }

//         if (
//             currentLine
//         ) {
//             lines.push(
//                 currentLine
//             )
//         }

//         currentLine = word
//     }

//     if (currentLine) {
//         lines.push(
//             currentLine
//         )
//     }

//     return lines.length
//         ? lines
//         : [text]
// }

// const CombinedSubAreaXAxisTick = ({
//     x,
//     y,
//     payload,
// }) => {
//     const item = payload?.payload || {}

//     const testLines = splitSubjectLabelIntoLines(
//         item?.testLabel || item?.testName || "Test",
//         13
//     )

//     const subjectLines = splitSubjectLabelIntoLines(
//         item?.subjectLabel || item?.subject || "Sub-area",
//         13
//     )

//     return (
//         <g transform={`translate(${x},${y})`}>
//             <text
//                 x={0}
//                 y={0}
//                 textAnchor="middle"
//                 fill="#6b7280"
//                 fontSize={8}
//                 fontWeight={600}
//             >
//                 {testLines.map((line, index) => (
//                     <tspan
//                         key={`test-${line}-${index}`}
//                         x={0}
//                         dy={index === 0 ? 0 : 9}
//                     >
//                         {line}
//                     </tspan>
//                 ))}
//             </text>

//             <text
//                 x={0}
//                 y={testLines.length * 9 + 5}
//                 textAnchor="middle"
//                 fill="#374151"
//                 fontSize={9}
//                 fontWeight={500}
//             >
//                 {subjectLines.map((line, index) => (
//                     <tspan
//                         key={`subject-${line}-${index}`}
//                         x={0}
//                         dy={index === 0 ? 0 : 11}
//                     >
//                         {line}
//                     </tspan>
//                 ))}
//             </text>
//         </g>
//     )
// }

// const AssessmentGroupedXAxisTick = ({
//     x,
//     y,
//     payload,
// }) => {
//     const lines =
//         splitSubjectLabelIntoLines(
//             payload?.value,
//             15
//         )

//     return (
//         <g
//             transform={`translate(${x},${y})`}
//         >
//             <text
//                 x={0}
//                 y={0}
//                 dy={22}
//                 textAnchor="middle"
//                 fill="#4b5563"
//                 fontSize={10}
//                 fontWeight={500}
//             >
//                 {lines.map(
//                     (
//                         line,
//                         index
//                     ) => (
//                         <tspan
//                             key={`${line}-${index}`}
//                             x={0}
//                             dy={
//                                 index ===
//                                     0
//                                     ? 0
//                                     : 12
//                             }
//                         >
//                             {line}
//                         </tspan>
//                     )
//                 )}
//             </text>
//         </g>
//     )
// }

// const AssessmentGroupedTooltip = ({
//     active,
//     payload,
//     platformLabel = "Platform Average",
// }) => {
//     if (
//         !active ||
//         !Array.isArray(
//             payload
//         ) ||
//         !payload.length
//     ) {
//         return null
//     }

//     const item =
//         payload[0]?.payload || {}

//     return (
//         <div className="min-w-[210px] rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-lg">
//             <div className="mb-2 break-words text-[12px] font-semibold leading-5 text-gray-800">
//                 {item.subject ||
//                     "Subject"}
//             </div>

//             <div className="space-y-1.5 text-[11px]">
//                 <div className="flex items-center justify-between gap-5">
//                     <span className="text-gray-500">
//                         My Performance
//                     </span>

//                     <span className="font-semibold text-blue-600">
//                         {formatPercentage(
//                             item.student
//                         )}
//                         %
//                     </span>
//                 </div>

//                 <div className="flex items-center justify-between gap-5">
//                     <span className="text-gray-500">
//                         {platformLabel}
//                     </span>

//                     <span className="font-semibold text-orange-500">
//                         {formatPercentage(
//                             item.platform
//                         )}
//                         %
//                     </span>
//                 </div>

//                 <div className="border-t border-gray-100 pt-1.5">
//                     <div className="flex items-center justify-between gap-5">
//                         <span className="text-gray-500">
//                             Difference
//                         </span>

//                         <span
//                             className={`font-semibold ${item.difference >
//                                 0
//                                 ? "text-emerald-600"
//                                 : item.difference <
//                                     0
//                                     ? "text-red-500"
//                                     : "text-gray-600"
//                                 }`}
//                         >
//                             {item.difference >
//                                 0
//                                 ? "+"
//                                 : ""}
//                             {formatPercentage(
//                                 item.difference
//                             )}
//                             %
//                         </span>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     )
// }
// const AssessmentGroupedLegend = ({
//     platformLabel = "Platform Average",
// }) => (
//     <div className="flex flex-wrap items-center justify-center gap-5 pb-1 text-[10px] text-gray-500">
//         <div className="flex items-center gap-1.5">
//             <span className="h-2.5 w-2.5 rounded-[2px] bg-blue-600" />

//             <span>
//                 My Performance
//             </span>
//         </div>

//         <div className="flex items-center gap-1.5">
//             <span className="h-2.5 w-2.5 rounded-[2px] bg-orange-500" />

//             <span>
//                 {platformLabel}
//             </span>
//         </div>
//     </div>
// )
// const AssessmentExamPerformancePanel = ({
//     response,
//     loading,
//     error,
//     comparisonScope = "institute",
// }) => {
//     const platformLabel =
//         comparisonScope === "global"
//             ? "Global Average"
//             : "Institute Average"
//     const payload =
//         useMemo(
//             () =>
//                 normalizeResponse(
//                     response
//                 ),
//             [response]
//         )

//     const comparison =
//         useMemo(() => {
//             const rows =
//                 Array.isArray(
//                     payload?.comparison
//                 )
//                     ? payload.comparison
//                     : Array.isArray(
//                         payload?.data
//                             ?.comparison
//                     )
//                         ? payload.data
//                             .comparison
//                         : []

//             return rows.filter(
//                 (item) =>
//                     item &&
//                     String(
//                         item?.subject ||
//                         item?.level1_name ||
//                         item?.section_name ||
//                         ""
//                     ).trim()
//             )
//         }, [payload])

//     const chartData =
//         useMemo(
//             () =>
//                 comparison.map(
//                     (item) => {
//                         const subject =
//                             String(
//                                 item?.subject ||
//                                 item?.level1_name ||
//                                 item?.section_name ||
//                                 "Subject"
//                             ).trim() ||
//                             "Subject"

//                         const student =
//                             parsePercentage(
//                                 item?.student_percentage
//                             )

//                         const platform =
//                             parsePercentage(
//                                 item?.platform_percentage
//                             )

//                         const difference =
//                             Number.isFinite(
//                                 Number(
//                                     item?.difference
//                                 )
//                             )
//                                 ? roundToTwoDecimals(
//                                     Number(
//                                         item.difference
//                                     )
//                                 )
//                                 : roundToTwoDecimals(
//                                     student -
//                                     platform
//                                 )

//                         return {
//                             subject,
//                             student,
//                             platform,
//                             difference,
//                         }
//                     }
//                 ),
//             [comparison]
//         )

//     const maximumLabelLines =
//         useMemo(() => {
//             if (
//                 !chartData.length
//             ) {
//                 return 1
//             }

//             return Math.max(
//                 ...chartData.map(
//                     (item) =>
//                         splitSubjectLabelIntoLines(
//                             item.subject,
//                             15
//                         ).length
//                 )
//             )
//         }, [chartData])

//     if (loading) {
//         return (
//             <AssessmentExamPerformanceSkeleton />
//         )
//     }

//     if (error) {
//         return (
//             <div className="border-t border-gray-100 bg-gray-50/60 p-4">
//                 <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-5 text-center text-sm text-red-600">
//                     {error}
//                 </div>
//             </div>
//         )
//     }

//     if (
//         !comparison.length
//     ) {
//         return (
//             <div className="border-t border-gray-100 bg-gray-50/60 p-4">
//                 <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-7 text-center">
//                     <div className="text-sm font-medium text-gray-600">
//                         Subject performance data is not available yet.
//                     </div>

//                     {payload?.message ? (
//                         <div className="mt-1 text-[11px] text-gray-400">
//                             {
//                                 payload.message
//                             }
//                         </div>
//                     ) : null}
//                 </div>
//             </div>
//         )
//     }

//     const chartMinimumWidth =
//         Math.max(
//             580,
//             chartData.length *
//             120
//         )

//     const xAxisHeight =
//         Math.max(
//             58,
//             38 +
//             maximumLabelLines *
//             12
//         )

//     return (
//         <div className="border-t border-gray-100 bg-gray-50/60 p-4">
//             <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//                 <div>
//                     <div className="flex items-center gap-2">
//                         <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
//                             <FiBarChart2 className="text-[12px]" />
//                         </span>

//                         <h4 className="text-[12px] font-bold uppercase tracking-wide text-gray-700">
//                             Subject Performance
//                         </h4>
//                     </div>

//                     <p className="mt-1 text-[10px] leading-4 text-gray-400">
//                         {comparisonScope === "global"
//                             ? "Student performance compared with the same-year global average for each subject."
//                             : "Student performance compared with the same-year institute average for each subject."}
//                     </p>
//                 </div>

//                 <ComparisonLegend
//                     platformLabel={
//                         comparisonScope === "global"
//                             ? "Global Avg"
//                             : "Institute Avg"
//                     }
//                 />
//             </div>

//             <div className="rounded-xl border border-gray-100 bg-white p-3">
//                 <div className="mb-1 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
//                     <div className="text-[11px] font-semibold text-gray-700">
//                         {comparisonScope === "global"
//                             ? "My Performance Vs Global Average"
//                             : "My Performance Vs Institute Average"}
//                     </div>

//                     <div className="text-[10px] text-gray-400">
//                         {
//                             chartData.length
//                         }{" "}
//                         {chartData.length ===
//                             1
//                             ? "subject"
//                             : "subjects"}
//                     </div>
//                 </div>

//                 <div className="w-full overflow-x-auto pb-1">
//                     <div
//                         className="h-[305px]"
//                         style={{
//                             minWidth:
//                                 `${chartMinimumWidth}px`,
//                         }}
//                     >
//                         <ResponsiveContainer
//                             width="100%"
//                             height="100%"
//                         >
//                             <BarChart
//                                 data={
//                                     chartData
//                                 }
//                                 barCategoryGap="34%"
//                                 barGap={4}
//                                 margin={{
//                                     top: 8,
//                                     right: 12,
//                                     left: -12,
//                                     bottom: 0,
//                                 }}
//                             >
//                                 <CartesianGrid
//                                     strokeDasharray="4 5"
//                                     vertical={
//                                         false
//                                     }
//                                     stroke="#e5e7eb"
//                                 />

//                                 <XAxis
//                                     dataKey="subject"
//                                     interval={0}
//                                     height={
//                                         xAxisHeight
//                                     }
//                                     tickMargin={
//                                         10
//                                     }
//                                     tick={
//                                         <AssessmentGroupedXAxisTick />
//                                     }
//                                     tickLine={
//                                         false
//                                     }
//                                     axisLine={{
//                                         stroke: "#d1d5db",
//                                     }}
//                                 />

//                                 <YAxis
//                                     domain={[
//                                         0,
//                                         100,
//                                     ]}
//                                     ticks={[
//                                         0,
//                                         20,
//                                         40,
//                                         60,
//                                         80,
//                                         100,
//                                     ]}
//                                     tickFormatter={(
//                                         value
//                                     ) =>
//                                         `${value}%`
//                                     }
//                                     tick={{
//                                         fill: "#9ca3af",
//                                         fontSize: 9,
//                                     }}
//                                     tickLine={
//                                         false
//                                     }
//                                     axisLine={
//                                         false
//                                     }
//                                     width={42}
//                                 />

//                                 <Tooltip
//                                     content={
//                                         <AssessmentGroupedTooltip
//                                             platformLabel={
//                                                 platformLabel
//                                             }
//                                         />
//                                     }
//                                     cursor={{
//                                         fill: "#f9fafb",
//                                     }}
//                                 />


//                                 <Bar
//                                     dataKey="student"
//                                     name="My Performance"
//                                     fill="#2563eb"
//                                     radius={[
//                                         4,
//                                         4,
//                                         0,
//                                         0,
//                                     ]}
//                                     maxBarSize={
//                                         30
//                                     }
//                                     animationDuration={
//                                         550
//                                     }
//                                 />

//                                 <Bar
//                                     dataKey="platform"
//                                     name={
//                                         platformLabel
//                                     }
//                                     fill="#f97316"
//                                     radius={[
//                                         4,
//                                         4,
//                                         0,
//                                         0,
//                                     ]}
//                                     maxBarSize={
//                                         30
//                                     }
//                                     animationDuration={
//                                         550
//                                     }
//                                 />
//                             </BarChart>
//                         </ResponsiveContainer>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     )
// }

// const AssessmentHistoryTimeline = ({
//     data,
//     loading,
//     error,
//     instituteName,
//     comparisonScope = "institute",
// }) => {
//     const [
//         openAssessmentKey,
//         setOpenAssessmentKey,
//     ] = useState(null)

//     const [
//         assessmentPerformance,
//         setAssessmentPerformance,
//     ] = useState({})

//     useEffect(() => {
//         setOpenAssessmentKey(null)
//         setAssessmentPerformance({})
//     }, [
//         comparisonScope,
//     ])

//     const assessments =
//         useMemo(() => {
//             const payload =
//                 normalizeResponse(
//                     data
//                 )

//             return Array.isArray(
//                 payload?.timeline
//             )
//                 ? payload.timeline
//                 : Array.isArray(
//                     payload?.data
//                 )
//                     ? payload.data
//                     : Array.isArray(
//                         payload
//                     )
//                         ? payload
//                         : []
//         }, [data])

//     const getAssessmentKey = (
//         assessment,
//         index
//     ) =>
//         `${assessment?.test_id ||
//         assessment?.exam_id ||
//         "test"
//         }-${assessment?.schedule_id ||
//         index
//         }`

//     const toggleAssessment =
//         async (
//             assessment,
//             index
//         ) => {
//             const assessmentKey =
//                 getAssessmentKey(
//                     assessment,
//                     index
//                 )

//             if (
//                 openAssessmentKey ===
//                 assessmentKey
//             ) {
//                 setOpenAssessmentKey(
//                     null
//                 )

//                 return
//             }

//             setOpenAssessmentKey(
//                 assessmentKey
//             )

//             const existing =
//                 assessmentPerformance[
//                 assessmentKey
//                 ]

//             if (
//                 existing?.loading ||
//                 existing?.data ||
//                 existing?.error
//             ) {
//                 return
//             }

//             const isCompleted =
//                 assessment?.is_completed ===
//                 true ||
//                 Number(
//                     assessment?.participation_status
//                 ) === 2 ||
//                 String(
//                     assessment?.status ||
//                     ""
//                 ).toLowerCase() ===
//                 "completed"

//             if (!isCompleted) {
//                 setAssessmentPerformance(
//                     (previous) => ({
//                         ...previous,

//                         [assessmentKey]:
//                         {
//                             loading:
//                                 false,

//                             data:
//                                 null,

//                             error:
//                                 "Subject performance is available only for completed assessments.",
//                         },
//                     })
//                 )

//                 return
//             }

//             const examId =
//                 Number(
//                     assessment?.exam_id ??
//                     assessment?.test_id
//                 )

//             if (
//                 !Number.isInteger(
//                     examId
//                 ) ||
//                 examId <= 0
//             ) {
//                 setAssessmentPerformance(
//                     (previous) => ({
//                         ...previous,

//                         [assessmentKey]:
//                         {
//                             loading:
//                                 false,

//                             data:
//                                 null,

//                             error:
//                                 "A valid exam ID was not found for this assessment.",
//                         },
//                     })
//                 )

//                 return
//             }

//             setAssessmentPerformance(
//                 (previous) => ({
//                     ...previous,

//                     [assessmentKey]:
//                     {
//                         loading:
//                             true,

//                         data:
//                             null,

//                         error:
//                             null,
//                     },
//                 })
//             )

//             try {
//                 const response =
//                     comparisonScope === "global"
//                         ? await fetchStudentGlobalExamSubjectPerformance(
//                             examId
//                         )
//                         : await fetchStudentExamSubjectPerformance(
//                             examId
//                         )

//                 const payload =
//                     normalizeResponse(
//                         response
//                     )

//                 if (
//                     payload?.success ===
//                     false
//                 ) {
//                     throw new Error(
//                         payload?.message ||
//                         "Assessment performance could not be loaded."
//                     )
//                 }

//                 const timelineScheduleId =
//                     Number(
//                         assessment?.schedule_id
//                     )

//                 const returnedScheduleId =
//                     Number(
//                         payload?.schedule_id
//                     )

//                 if (
//                     Number.isInteger(
//                         timelineScheduleId
//                     ) &&
//                     timelineScheduleId >
//                     0 &&
//                     Number.isInteger(
//                         returnedScheduleId
//                     ) &&
//                     returnedScheduleId >
//                     0 &&
//                     timelineScheduleId !==
//                     returnedScheduleId
//                 ) {
//                     throw new Error(
//                         "Performance data for this exact assessment schedule is not available."
//                     )
//                 }

//                 setAssessmentPerformance(
//                     (previous) => ({
//                         ...previous,

//                         [assessmentKey]:
//                         {
//                             loading:
//                                 false,

//                             data:
//                                 payload ||
//                                 {},

//                             error:
//                                 null,
//                         },
//                     })
//                 )
//             } catch (
//             requestError
//             ) {
//                 console.error(
//                     "Failed to load assessment performance:",
//                     requestError
//                 )

//                 setAssessmentPerformance(
//                     (previous) => ({
//                         ...previous,

//                         [assessmentKey]:
//                         {
//                             loading:
//                                 false,

//                             data:
//                                 null,

//                             error:
//                                 requestError?.message ||
//                                 "Assessment performance could not be loaded.",
//                         },
//                     })
//                 )
//             }
//         }

//     if (loading) {
//         return (
//             <AssessmentTimelineSkeleton />
//         )
//     }

//     if (error) {
//         return (
//             <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
//                 {error}
//             </div>
//         )
//     }

//     if (!assessments.length) {
//         return (
//             <div className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
//                 No assessment participation is available yet.
//             </div>
//         )
//     }

//     return (
//         <div className="space-y-3">
//             {assessments.map(
//                 (
//                     assessment,
//                     index
//                 ) => {
//                     const color =
//                         ASSESSMENT_COLORS[
//                         index %
//                         ASSESSMENT_COLORS.length
//                         ]

//                     const isCompleted =
//                         assessment?.is_completed ===
//                         true ||
//                         Number(
//                             assessment?.participation_status
//                         ) === 2 ||
//                         String(
//                             assessment?.status ||
//                             ""
//                         ).toLowerCase() ===
//                         "completed"

//                     const subjects =
//                         Array.isArray(
//                             assessment?.subjects
//                         )
//                             ? assessment.subjects
//                             : []

//                     const assessmentKey =
//                         getAssessmentKey(
//                             assessment,
//                             index
//                         )

//                     const expanded =
//                         openAssessmentKey ===
//                         assessmentKey

//                     const performanceState =
//                         assessmentPerformance[
//                         assessmentKey
//                         ] || {
//                             loading:
//                                 false,

//                             data:
//                                 null,

//                             error:
//                                 null,
//                         }

//                     return (
//                         <article
//                             key={
//                                 assessmentKey
//                             }
//                             className="relative overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
//                             style={{
//                                 borderLeft:
//                                     `8px solid ${color.accent}`,
//                             }}
//                         >
//                             <button
//                                 type="button"
//                                 onClick={() =>
//                                     toggleAssessment(
//                                         assessment,
//                                         index
//                                     )
//                                 }
//                                 aria-expanded={
//                                     expanded
//                                 }
//                                 className="relative block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-400"
//                             >
//                                 <div
//                                     className="pointer-events-none absolute inset-y-0 right-0 w-7"
//                                     style={{
//                                         backgroundColor:
//                                             color.tint,
//                                     }}
//                                 />

//                                 <div className="relative px-4 py-3 pr-10">
//                                     <div className="flex flex-col gap-3 border-b border-gray-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
//                                         <div className="flex min-w-0 items-baseline gap-2">
//                                             <h3
//                                                 className="truncate text-[13px] font-bold text-gray-800"
//                                                 title={
//                                                     assessment?.exam_name ||
//                                                     assessment?.test_name ||
//                                                     "Assessment"
//                                                 }
//                                             >
//                                                 {assessment?.exam_name ||
//                                                     assessment?.test_name ||
//                                                     "Assessment"}
//                                             </h3>

//                                             <span className="shrink-0 text-[11px] text-gray-400">
//                                                 {comparisonScope === "global"
//                                                     ? "Global benchmark"
//                                                     : instituteName ||
//                                                     "Institute"}
//                                             </span>
//                                         </div>

//                                         <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500">
//                                             <span
//                                                 className={`rounded-full px-2.5 py-1 font-semibold ${isCompleted
//                                                     ? "bg-emerald-100 text-emerald-600"
//                                                     : "bg-amber-100 text-amber-700"
//                                                     }`}
//                                             >
//                                                 {isCompleted
//                                                     ? "Completed"
//                                                     : "Terminated"}
//                                             </span>

//                                             <span>
//                                                 {formatAssessmentDateTime(
//                                                     assessment?.started_at
//                                                 )}
//                                             </span>

//                                             <FiClock className="text-gray-400" />

//                                             <span>
//                                                 {formatAssessmentDateTime(
//                                                     assessment?.ended_at
//                                                 )}
//                                             </span>
//                                         </div>
//                                     </div>

//                                     <div
//                                         className={`mt-3 grid gap-x-8 gap-y-3 ${subjects.length >
//                                             3
//                                             ? "sm:grid-cols-2 lg:grid-cols-4"
//                                             : "sm:grid-cols-2 lg:grid-cols-3"
//                                             }`}
//                                     >
//                                         {subjects.length ? (
//                                             subjects.map(
//                                                 (
//                                                     subject,
//                                                     subjectIndex
//                                                 ) => (
//                                                     <div
//                                                         key={`${subject?.subject_name ||
//                                                             subject?.subject ||
//                                                             "subject"
//                                                             }-${subjectIndex}`}
//                                                         className="min-w-0"
//                                                     >
//                                                         <div
//                                                             className="truncate text-[11px] font-medium text-gray-500"
//                                                             title={
//                                                                 subject?.subject_name ||
//                                                                 subject?.subject ||
//                                                                 "Subject"
//                                                             }
//                                                         >
//                                                             {subject?.subject_name ||
//                                                                 subject?.subject ||
//                                                                 "Subject"}
//                                                         </div>

//                                                         {subject?.student_percentage !== null &&
//                                                             subject?.student_percentage !== undefined &&
//                                                             subject?.student_percentage !== "" ? (
//                                                             <div className="mt-1.5">
//                                                                 <div className="flex items-end gap-1">
//                                                                     <span className="text-[18px] font-bold leading-none text-blue-600">
//                                                                         {formatPercentage(
//                                                                             clampPercentage(
//                                                                                 subject?.student_percentage
//                                                                             )
//                                                                         )}
//                                                                         %
//                                                                     </span>

//                                                                     <span className="pb-[1px] text-[9px] font-medium text-gray-400">
//                                                                         score
//                                                                     </span>
//                                                                 </div>

//                                                                 <div className="mt-2 h-1.5 w-full max-w-[150px] overflow-hidden rounded-full bg-gray-100">
//                                                                     <div
//                                                                         className="h-full rounded-full bg-blue-500 transition-[width] duration-500"
//                                                                         style={{
//                                                                             width: `${clampPercentage(
//                                                                                 subject?.student_percentage
//                                                                             )}%`,
//                                                                         }}
//                                                                     />
//                                                                 </div>
//                                                             </div>
//                                                         ) : (
//                                                             <div className="mt-1.5 text-[11px] font-semibold text-gray-400">
//                                                                 Score not available
//                                                             </div>
//                                                         )}
//                                                     </div>
//                                                 )
//                                             )
//                                         ) : (
//                                             <div className="text-[11px] text-gray-400">
//                                                 No subject performance available.
//                                             </div>
//                                         )}
//                                     </div>

//                                     <FiChevronRight
//                                         className={`absolute right-0 top-1/2 -translate-y-1/2 text-sm transition-transform duration-300 ease-out ${expanded
//                                             ? "rotate-90"
//                                             : "rotate-0"
//                                             }`}
//                                         style={{
//                                             color:
//                                                 color.accent,
//                                         }}
//                                     />
//                                 </div>
//                             </button>

//                             <div
//                                 className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${expanded
//                                     ? "grid-rows-[1fr] opacity-100"
//                                     : "grid-rows-[0fr] opacity-0"
//                                     }`}
//                             >
//                                 <div className="min-h-0 overflow-hidden">
//                                     <AssessmentExamPerformancePanel
//                                         response={
//                                             performanceState.data
//                                         }
//                                         loading={
//                                             performanceState.loading
//                                         }
//                                         error={
//                                             performanceState.error
//                                         }
//                                         comparisonScope={
//                                             comparisonScope
//                                         }
//                                     />
//                                 </div>
//                             </div>
//                         </article>
//                     )
//                 }
//             )}
//         </div>
//     )
// }


// const DashboardScopeSwitch = ({
//     value,
//     onChange,
//     instituteName,
//     disabled = false,
// }) => {
//     const options = [
//         {
//             value: "institute",
//             label: "My Institute",
//             caption:
//                 instituteName ||
//                 "Selected institute",
//             icon: FiHome,
//         },
//         {
//             value: "global",
//             label: "Global",
//             caption:
//                 "All institutes",
//             icon: FiGlobe,
//         },
//     ]

//     return (
//         <div
//             className="inline-flex w-full rounded-2xl border border-gray-200 bg-gray-100/80 p-1 shadow-inner sm:w-auto"
//             role="radiogroup"
//             aria-label="Statistics comparison scope"
//         >
//             {options.map(
//                 (option) => {
//                     const active =
//                         value ===
//                         option.value

//                     const Icon =
//                         option.icon

//                     return (
//                         <button
//                             key={
//                                 option.value
//                             }
//                             type="button"
//                             role="radio"
//                             aria-checked={
//                                 active
//                             }
//                             disabled={
//                                 disabled
//                             }
//                             onClick={() =>
//                                 onChange(
//                                     option.value
//                                 )
//                             }
//                             className={`group flex min-w-0 flex-1 items-center gap-2 rounded-xl px-3 py-2 text-left transition-all duration-200 sm:min-w-[150px] sm:flex-none ${active
//                                 ? "bg-white text-gray-900 shadow-sm ring-1 ring-black/[0.04]"
//                                 : "text-gray-500 hover:bg-white/60 hover:text-gray-700"
//                                 } ${disabled
//                                     ? "cursor-not-allowed opacity-60"
//                                     : ""
//                                 }`}
//                         >
//                             <span
//                                 className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${active
//                                     ? "bg-indigo-50 text-indigo-600"
//                                     : "bg-gray-200/70 text-gray-500 group-hover:bg-gray-100"
//                                     }`}
//                             >
//                                 <Icon className="text-[15px]" />
//                             </span>

//                             <span className="min-w-0">
//                                 <span className="block text-[12px] font-bold leading-4">
//                                     {
//                                         option.label
//                                     }
//                                 </span>

//                                 <span className="block max-w-[105px] truncate text-[9px] leading-3 text-gray-400">
//                                     {
//                                         option.caption
//                                     }
//                                 </span>
//                             </span>
//                         </button>
//                     )
//                 }
//             )}
//         </div>
//     )
// }

// const StudentDashboardV2 = () => {
//     const [
//         selectedInstituteId,
//         setSelectedInstituteId,
//     ] = useState(null)

//     const [
//         comparisonScope,
//         setComparisonScope,
//     ] = useState("institute")

//     const [
//         studentData,
//         setStudentData,
//     ] = useState(null)

//     const [
//         studentPriOutOfTen,
//         setStudentPriOutOfTen,
//     ] = useState(null)
//     const [studentPriLoading, setStudentPriLoading] = useState(true)
//     const [studentPriError, setStudentPriError] = useState(null)
//     const [institutePlatformError, setInstitutePlatformError] = useState(null)

//     const [
//         institutePlatformData,
//         setInstitutePlatformData,
//     ] = useState(null)

//     const [
//         platformData,
//         setPlatformData,
//     ] = useState(null)

//     const [
//         comparisonData,
//         setComparisonData,
//     ] = useState(null)

//     const [
//         timelineData,
//         setTimelineData,
//     ] = useState(null)

//     const [
//         assessmentHistoryData,
//         setAssessmentHistoryData,
//     ] = useState(null)

//     const [
//         loading,
//         setLoading,
//     ] = useState(true)

//     const [
//         platformLoading,
//         setPlatformLoading,
//     ] = useState(true)

//     const [
//         comparisonLoading,
//         setComparisonLoading,
//     ] = useState(true)

//     const [
//         timelineLoading,
//         setTimelineLoading,
//     ] = useState(true)

//     const [
//         assessmentHistoryLoading,
//         setAssessmentHistoryLoading,
//     ] = useState(true)

//     const [
//         error,
//         setError,
//     ] = useState(null)

//     const [
//         platformError,
//         setPlatformError,
//     ] = useState(null)

//     const [
//         comparisonError,
//         setComparisonError,
//     ] = useState(null)

//     const [
//         timelineError,
//         setTimelineError,
//     ] = useState(null)

//     const [
//         assessmentHistoryError,
//         setAssessmentHistoryError,
//     ] = useState(null)

//     useEffect(() => {
//         let isMounted = true

//         const loadStudentPri = async () => {
//             setStudentPriLoading(true)
//             setStudentPriError(null)

//             try {
//                 const response = await fetchStudentSelfPriInTen()
//                 const payload =
//                     response?.studentSelfPriInTen !== undefined ||
//                         response?.success !== undefined
//                         ? response
//                         : response?.data ?? response ?? {}

//                 if (payload?.success === false) {
//                     throw new Error(payload?.message || "Student PRI could not be loaded.")
//                 }

//                 const value = readMetric(payload?.studentSelfPriInTen)
//                 if (!isMounted) return

//                 setStudentPriOutOfTen(
//                     value !== null && value >= 0 && value <= 10 ? value : null
//                 )
//             } catch (err) {
//                 if (!isMounted) return
//                 setStudentPriOutOfTen(null)
//                 setStudentPriError(err?.message || "Student PRI could not be loaded.")
//             } finally {
//                 if (isMounted) setStudentPriLoading(false)
//             }
//         }

//         loadStudentPri()

//         return () => {
//             isMounted = false
//         }
//     }, [])

//     useEffect(() => {
//         let isMounted = true

//         const loadBaseDashboard =
//             async () => {
//                 try {
//                     setLoading(
//                         true
//                     )

//                     setError(null)
//                     setInstitutePlatformError(null)

//                     const userData =
//                         safelyParseUserData()

//                     const instituteId =
//                         userData?.selectedInstituteId

//                     if (
//                         !instituteId
//                     ) {
//                         throw new Error(
//                             "Selected institute ID was not found."
//                         )
//                     }

//                     if (
//                         !isMounted
//                     ) {
//                         return
//                     }

//                     setSelectedInstituteId(
//                         instituteId
//                     )

//                     const [studentResult, instituteResult] = await Promise.allSettled([
//                         fetchStudentPri(instituteId),
//                         fetchStudentPlatformAveragePri(instituteId),
//                     ])

//                     if (!isMounted) return

//                     if (studentResult.status === "fulfilled") {
//                         const payload = normalizeResponse(studentResult.value)
//                         if (payload?.success === false || !payload || typeof payload !== "object") {
//                             setStudentData(null)
//                             setError(payload?.message || "Student performance could not be loaded.")
//                         } else {
//                             setStudentData(payload)
//                         }
//                     } else {
//                         setStudentData(null)
//                         setError(studentResult.reason?.message || "Student performance could not be loaded.")
//                     }

//                     if (instituteResult.status === "fulfilled") {
//                         const payload = normalizeResponse(instituteResult.value)
//                         if (payload?.success === false || !payload || typeof payload !== "object") {
//                             setInstitutePlatformData(null)
//                             setInstitutePlatformError(payload?.message || "Institute statistics could not be loaded.")
//                         } else {
//                             setInstitutePlatformData(payload)
//                             setInstitutePlatformError(null)
//                         }
//                     } else {
//                         setInstitutePlatformData(null)
//                         setInstitutePlatformError(instituteResult.reason?.message || "Institute statistics could not be loaded.")
//                     }
//                 } catch (err) {
//                     console.error(
//                         "Failed to load student dashboard:",
//                         err
//                     )

//                     if (
//                         isMounted
//                     ) {
//                         setError(
//                             err?.message ||
//                             "Couldn't load your progress right now."
//                         )
//                     }
//                 } finally {
//                     if (
//                         isMounted
//                     ) {
//                         setLoading(
//                             false
//                         )
//                     }
//                 }
//             }

//         loadBaseDashboard()

//         return () => {
//             isMounted = false
//         }
//     }, [])

//     useEffect(() => {
//         let isMounted = true

//         if (
//             !selectedInstituteId
//         ) {
//             return undefined
//         }

//         const loadScopedStatistics =
//             async () => {
//                 setPlatformLoading(
//                     true
//                 )

//                 setComparisonLoading(
//                     true
//                 )

//                 setTimelineLoading(
//                     true
//                 )

//                 setAssessmentHistoryLoading(
//                     true
//                 )

//                 setPlatformError(
//                     null
//                 )

//                 setComparisonError(
//                     null
//                 )

//                 setTimelineError(
//                     null
//                 )

//                 setAssessmentHistoryError(
//                     null
//                 )

//                 setPlatformData(
//                     null
//                 )

//                 setComparisonData(
//                     null
//                 )

//                 setTimelineData(
//                     null
//                 )

//                 setAssessmentHistoryData(
//                     null
//                 )

//                 const isGlobal =
//                     comparisonScope ===
//                     "global"

//                 const platformPromise =
//                     isGlobal
//                         ? fetchStudentGlobalYearPlatformAveragePri()
//                         : institutePlatformError
//                             ? Promise.reject(new Error(institutePlatformError))
//                             : institutePlatformData
//                                 ? Promise.resolve(institutePlatformData)
//                                 : Promise.reject(new Error("Institute statistics are unavailable."))

//                 const comparisonPromise =
//                     isGlobal
//                         ? fetchStudentGlobalSectionComparison()
//                         : fetchStudentSectionComparison(
//                             selectedInstituteId
//                         )

//                 const timelinePromise =
//                     isGlobal
//                         ? fetchStudentGlobalPerformanceTimeLine()
//                         : fetchStudentPerformanceTimeLine(
//                             selectedInstituteId
//                         )

//                 const historyPromise =
//                     isGlobal
//                         ? fetchStudentGlobalAssessmentTimeline()
//                         : fetchStudentAssessmentTimeline(
//                             selectedInstituteId
//                         )

//                 const [
//                     platformResult,
//                     comparisonResult,
//                     timelineResult,
//                     historyResult,
//                 ] =
//                     await Promise.allSettled([
//                         platformPromise,
//                         comparisonPromise,
//                         timelinePromise,
//                         historyPromise,
//                     ])

//                 if (
//                     !isMounted
//                 ) {
//                     return
//                 }

//                 if (
//                     platformResult.status ===
//                     "fulfilled"
//                 ) {
//                     const payload =
//                         normalizeResponse(
//                             platformResult.value
//                         )

//                     if (
//                         payload?.success === false || !payload || typeof payload !== "object"
//                     ) {
//                         setPlatformData(
//                             {}
//                         )

//                         setPlatformError(
//                             payload?.message ||
//                             "Platform statistics could not be loaded."
//                         )
//                     } else {
//                         setPlatformData(
//                             payload ||
//                             {}
//                         )
//                     }
//                 } else {
//                     console.error(
//                         "Failed to load platform statistics:",
//                         platformResult.reason
//                     )

//                     setPlatformData(
//                         {}
//                     )

//                     setPlatformError(
//                         platformResult.reason
//                             ?.message ||
//                         "Platform statistics could not be loaded."
//                     )
//                 }

//                 setPlatformLoading(
//                     false
//                 )

//                 if (
//                     comparisonResult.status ===
//                     "fulfilled"
//                 ) {
//                     const payload =
//                         normalizeResponse(
//                             comparisonResult.value
//                         )

//                     if (
//                         payload?.success ===
//                         false
//                     ) {
//                         setComparisonData({
//                             success:
//                                 false,

//                             comparison:
//                                 [],
//                         })

//                         setComparisonError(
//                             payload?.message ||
//                             "Subject comparison data could not be loaded."
//                         )
//                     } else {
//                         setComparisonData(
//                             payload ||
//                             {}
//                         )
//                     }
//                 } else {
//                     console.error(
//                         "Failed to load subject comparison:",
//                         comparisonResult.reason
//                     )

//                     setComparisonData({
//                         success:
//                             false,

//                         comparison:
//                             [],
//                     })

//                     setComparisonError(
//                         comparisonResult.reason
//                             ?.message ||
//                         "Subject comparison data could not be loaded."
//                     )
//                 }

//                 setComparisonLoading(
//                     false
//                 )

//                 if (
//                     timelineResult.status ===
//                     "fulfilled"
//                 ) {
//                     const payload =
//                         normalizeResponse(
//                             timelineResult.value
//                         )

//                     if (
//                         payload?.success ===
//                         false
//                     ) {
//                         setTimelineData(
//                             []
//                         )

//                         setTimelineError(
//                             payload?.message ||
//                             "Performance timeline could not be loaded."
//                         )
//                     } else {
//                         const normalizedTimeline =
//                             Array.isArray(
//                                 payload
//                             )
//                                 ? payload
//                                 : Array.isArray(
//                                     payload?.timeline
//                                 )
//                                     ? payload.timeline
//                                     : Array.isArray(
//                                         payload?.data
//                                     )
//                                         ? payload.data
//                                         : []

//                         setTimelineData(
//                             normalizedTimeline
//                         )
//                     }
//                 } else {
//                     console.error(
//                         "Failed to load performance timeline:",
//                         timelineResult.reason
//                     )

//                     setTimelineData(
//                         []
//                     )

//                     setTimelineError(
//                         timelineResult.reason
//                             ?.message ||
//                         "Performance timeline could not be loaded."
//                     )
//                 }

//                 setTimelineLoading(
//                     false
//                 )

//                 if (
//                     historyResult.status ===
//                     "fulfilled"
//                 ) {
//                     const payload =
//                         normalizeResponse(
//                             historyResult.value
//                         )

//                     if (
//                         payload?.success ===
//                         false
//                     ) {
//                         setAssessmentHistoryData({
//                             success:
//                                 false,

//                             timeline:
//                                 [],
//                         })

//                         setAssessmentHistoryError(
//                             payload?.message ||
//                             "Assessment history could not be loaded."
//                         )
//                     } else {
//                         setAssessmentHistoryData(
//                             payload ||
//                             {}
//                         )
//                     }
//                 } else {
//                     console.error(
//                         "Failed to load assessment history:",
//                         historyResult.reason
//                     )

//                     setAssessmentHistoryData({
//                         success:
//                             false,

//                         timeline:
//                             [],
//                     })

//                     setAssessmentHistoryError(
//                         historyResult.reason
//                             ?.message ||
//                         "Assessment history could not be loaded."
//                     )
//                 }

//                 setAssessmentHistoryLoading(
//                     false
//                 )
//             }

//         loadScopedStatistics()

//         return () => {
//             isMounted = false
//         }
//     }, [
//         selectedInstituteId,
//         comparisonScope,
//         institutePlatformData,
//     ])

//     const isGlobalScope =
//         comparisonScope ===
//         "global"

//     const assessmentHistoryPayload =
//         useMemo(
//             () =>
//                 normalizeResponse(
//                     assessmentHistoryData
//                 ),
//             [
//                 assessmentHistoryData,
//             ]
//         )

//     const globalCompletedCount = readMetric(
//         assessmentHistoryPayload?.completed_assessments
//     )
//     const globalTotalCount = readMetric(
//         assessmentHistoryPayload?.total_assessments
//     )
//     const instituteCompletedCount = readMetric(
//         studentData?.completed_weighted_tests
//     )
//     const instituteTotalCount = readMetric(
//         studentData?.total_weighted_tests ?? institutePlatformData?.total_weighted_tests
//     )
//     const completedCount = isGlobalScope ? globalCompletedCount : instituteCompletedCount
//     const totalCount = isGlobalScope ? globalTotalCount : instituteTotalCount
//     const practiceCount = readMetric(
//         studentData?.completed_practice_tests ?? studentData?.practice_count
//     )
//     const gradedCount = readMetric(
//         studentData?.completed_graded_tests ?? studentData?.graded_count
//     )
//     // Student Average is the student's institute dashboard average in both comparison modes.
//     const averageScore = readMetric(studentData?.overall_percentage)
//     const attemptsCount = completedCount
//     const platformAverage = readMetric(platformData?.platform_overall_percentage)
//     const calculatedPlatformAverageDiff =
//         averageScore !== null && platformAverage !== null
//             ? roundToTwoDecimals(averageScore - platformAverage)
//             : null
//     const platformAverageDiff =
//         !isGlobalScope && readMetric(studentData?.platform_average_diff) !== null
//             ? roundToTwoDecimals(studentData.platform_average_diff)
//             : calculatedPlatformAverageDiff
//     const isAboveAvg = platformAverageDiff !== null && platformAverageDiff >= 0
//     const comparisonAverageLabel = isGlobalScope ? "Global Avg" : "Institute Avg"
//     const platformComparisonCaption = platformAverageDiff === null
//         ? "Comparison unavailable"
//         : platformAverageDiff === 0
//             ? `Same as ${comparisonAverageLabel}`
//             : `${isAboveAvg ? "+" : ""}${formatPercentage(platformAverageDiff)}% ${isAboveAvg ? "Above" : "Below"} ${comparisonAverageLabel}`

//     const upcomingAssessment = institutePlatformData?.upcoming_assessment ?? null
//     const hasUpcomingAssessment = upcomingAssessment !== null && typeof upcomingAssessment === "object"
//     const nextAssessmentDate = hasUpcomingAssessment
//         ? institutePlatformData?.next_assessment_date ?? upcomingAssessment?.display_date ?? "N/A"
//         : "No Upcoming Assessment"
//     const nextAssessmentLabel = hasUpcomingAssessment
//         ? institutePlatformData?.next_assessment_label ?? upcomingAssessment?.name ?? upcomingAssessment?.label ?? "Upcoming Assessment"
//         : "No assessment is currently scheduled"
//     const nextAssessmentDaysLeft = hasUpcomingAssessment
//         ? institutePlatformData?.next_assessment_days_left ?? upcomingAssessment?.days_left ?? null
//         : null
//     const nextAssessmentCaption = hasUpcomingAssessment && nextAssessmentDaysLeft !== null
//         ? `${nextAssessmentLabel} · ${getDaysCaption(nextAssessmentDaysLeft)}`
//         : nextAssessmentLabel

//     const subscriptionType =
//         studentData
//             ?.student
//             ?.institute_name ??
//         FALLBACKS.subscriptionType

//     const department =
//         studentData
//             ?.student
//             ?.department_name ??
//         studentData
//             ?.student
//             ?.course_name ??
//         FALLBACKS.department

//     const globalSubjectNames =
//         useMemo(() => {
//             if (
//                 !isGlobalScope ||
//                 !Array.isArray(
//                     comparisonData
//                         ?.comparison
//                 )
//             ) {
//                 return []
//             }

//             return [
//                 ...new Set(
//                     comparisonData
//                         .comparison
//                         .map(
//                             (item) =>
//                                 String(
//                                     item?.subject ||
//                                     item?.level1_name ||
//                                     ""
//                                 ).trim()
//                         )
//                         .filter(
//                             Boolean
//                         )
//                 ),
//             ]
//         }, [
//             isGlobalScope,
//             comparisonData,
//         ])

//     const summaryLoading = loading

//     const scopeDescription =
//         isGlobalScope
//             ? "Your performance is compared with students from the same passing year across all contributing institutes."
//             : `Your performance is compared with students from the same passing year in ${subscriptionType}.`

//     return (
//         <RootLayout>
//             <style>{`
//                 @keyframes sd-shimmer {
//                     100% {
//                         transform: translateX(100%);
//                     }
//                 }

//                 @media (prefers-reduced-motion: reduce) {
//                     .animate-\\[sd-shimmer_1\\.4s_infinite\\] {
//                         animation: none;
//                     }
//                 }
//             `}</style>

//             <div className="mx-auto max-w-[1180px] px-2 pb-10">
//                 <header className="mb-5">
//                     <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
//                         <div>
//                             <h1 className="mb-1 text-[26px] font-bold tracking-tight text-gray-900">
//                                 My progress
//                             </h1>

//                             {loading ? (
//                                 <Shimmer className="mt-1 h-3.5 w-[220px]" />
//                             ) : (
//                                 <p className="text-sm text-gray-500">
//                                     {
//                                         subscriptionType
//                                     }{" "}
//                                     ·{" "}
//                                     {
//                                         department
//                                     }{" "}
//                                     {
//                                         studentData
//                                             ?.student
//                                             ?.current_academic_year
//                                     }
//                                 </p>
//                             )}
//                         </div>

//                         <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
//                             {studentPriLoading ? (
//                                 <div
//                                     role="status"
//                                     aria-live="polite"
//                                     className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none"
//                                 >
//                                     <span
//                                         className="h-4 w-4 shrink-0 animate-spin rounded-full border-[2px] border-gray-200 border-t-indigo-600"
//                                         aria-hidden="true"
//                                     />

//                                     <span className="min-w-0">
//                                         <span className="block text-[12px] font-bold leading-4 text-gray-900">
//                                             Student PRI
//                                         </span>

//                                         <span className="block text-[9px] leading-3 text-gray-400">
//                                             Loading...
//                                         </span>
//                                     </span>
//                                 </div>
//                             ) : studentPriError ? (
//                                 <div
//                                     role="alert"
//                                     className="flex min-w-0 flex-1 flex-col justify-center rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none"
//                                 >
//                                     <span className="block text-[12px] font-bold leading-4 text-gray-900">
//                                         Student PRI
//                                     </span>

//                                     <span
//                                         className="block max-w-[105px] truncate text-[9px] leading-3 text-red-500"
//                                         title={studentPriError}
//                                     >
//                                         Unable to load
//                                     </span>
//                                 </div>
//                             ) : studentPriOutOfTen === null ? (
//                                 <div className="flex min-w-0 flex-1 items-center rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none">
//                                     <span className="min-w-0">
//                                         <span className="block text-[12px] font-bold leading-4 text-gray-900">
//                                             Student PRI
//                                         </span>

//                                         <span className="block max-w-[105px] truncate text-[9px] leading-3 text-gray-400">
//                                             N/A
//                                         </span>
//                                     </span>
//                                 </div>
//                             ) : (
//                                 <div className="flex min-w-0 flex-1 items-center rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none">
//                                     <span className="min-w-0">
//                                         <span className="block text-[12px] font-bold leading-4 text-gray-900">
//                                             Student PRI
//                                         </span>

//                                         <span className="block text-[18px] font-bold leading-5 text-gray-900">
//                                             {studentPriOutOfTen}
//                                         </span>
//                                     </span>
//                                 </div>
//                             )}

//                             <DashboardScopeSwitch
//                                 value={
//                                     comparisonScope
//                                 }
//                                 onChange={
//                                     setComparisonScope
//                                 }
//                                 instituteName={
//                                     subscriptionType
//                                 }
//                                 disabled={
//                                     !selectedInstituteId
//                                 }
//                             />
//                         </div>
//                     </div>

//                     <div
//                         className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 ${isGlobalScope
//                             ? "border-indigo-100 bg-indigo-50/70"
//                             : "border-gray-100 bg-gray-50/80"
//                             }`}
//                     >
//                         <span
//                             className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${isGlobalScope
//                                 ? "bg-indigo-100 text-indigo-600"
//                                 : "bg-white text-gray-500 shadow-sm"
//                                 }`}
//                         >
//                             {isGlobalScope ? (
//                                 <FiGlobe className="text-[12px]" />
//                             ) : (
//                                 <FiHome className="text-[12px]" />
//                             )}
//                         </span>

//                         <div className="min-w-0">
//                             <div
//                                 className={`text-[11px] font-bold ${isGlobalScope
//                                     ? "text-indigo-700"
//                                     : "text-gray-700"
//                                     }`}
//                             >
//                                 {isGlobalScope
//                                     ? "Global statistics"
//                                     : "Institute statistics"}
//                             </div>

//                             <p className="mt-0.5 text-[10px] leading-4 text-gray-500">
//                                 {
//                                     scopeDescription
//                                 }
//                             </p>
//                         </div>
//                     </div>
//                 </header>

//                 <section className="mb-5 rounded-2xl border border-gray-100 bg-white p-5 pb-6">
//                     <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
//                         <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
//                             Assessment Overview
//                         </h2>

//                         <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-[10px] font-semibold text-gray-500">
//                             {isGlobalScope ? (
//                                 <FiGlobe />
//                             ) : (
//                                 <FiHome />
//                             )}

//                             {isGlobalScope
//                                 ? "Global comparison"
//                                 : "Institute comparison"}
//                         </span>
//                     </div>

//                     <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
//                         {summaryLoading ? (
//                             <>
//                                 <StatCardSkeleton />
//                                 <StatCardSkeleton />
//                                 <StatCardSkeleton />
//                                 <StatCardSkeleton />
//                             </>
//                         ) : (
//                             <>
//                                 {isGlobalScope ? (
//                                     assessmentHistoryError ? (
//                                         <ApiErrorCard title="Completed Assessments" message={assessmentHistoryError} />
//                                     ) : assessmentHistoryLoading ? (
//                                         <StatCardSkeleton />
//                                     ) : (
//                                         <StatCard
//                                             tone="green"
//                                             icon={<FiEdit3 />}
//                                             label="Completed Assessments"
//                                             value={`${formatMetric(completedCount)} of ${formatMetric(totalCount)}`}
//                                             captionNode={<div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500"><FiGlobe className="text-indigo-500" /> Across all institutes</div>}
//                                         />
//                                     )
//                                 ) : error ? (
//                                     <ApiErrorCard title="Completed Assessments" message={error} />
//                                 ) : (
//                                     <StatCard
//                                         tone="green"
//                                         icon={<FiEdit3 />}
//                                         label="Completed Assessments"
//                                         value={`${formatMetric(completedCount)} of ${formatMetric(totalCount)}`}
//                                         captionNode={<GradedPracticeCaption gradedCount={formatMetric(gradedCount)} practiceCount={formatMetric(practiceCount)} />}
//                                     />
//                                 )}

//                                 {error ? (
//                                     <ApiErrorCard title="Student Average" message={error} />
//                                 ) : (
//                                     <StatCard
//                                         tone="blue"
//                                         icon={<FiTarget />}
//                                         label="Student average"
//                                         value={formatMetric(averageScore, "%")}
//                                         caption={`Across ${formatMetric(attemptsCount)} completed assessments`}
//                                     />
//                                 )}

//                                 {platformError ? (
//                                     <ApiErrorCard title={isGlobalScope ? "Global Average" : "Institute Average"} message={platformError} />
//                                 ) : platformLoading ? (
//                                     <StatCardSkeleton />
//                                 ) : (
//                                     <StatCard
//                                         tone="gray"
//                                         icon={isGlobalScope ? <FiGlobe /> : <FiCompass />}
//                                         label={isGlobalScope ? "Global Average" : "Institute Average"}
//                                         value={formatMetric(platformAverage, "%")}
//                                         caption={platformComparisonCaption}
//                                         captionClass={platformAverageDiff === null ? "font-semibold text-gray-500" : isAboveAvg ? "font-semibold text-emerald-600" : "font-semibold text-red-600"}
//                                     />
//                                 )}

//                                 {institutePlatformError ? (
//                                     <ApiErrorCard title="Next Assessment" message={institutePlatformError} />
//                                 ) : (
//                                     <StatCard
//                                         tone="orange"
//                                         icon={<FiCalendar />}
//                                         label="Next Assessment"
//                                         value={nextAssessmentDate}
//                                         valueClass={hasUpcomingAssessment ? "text-[26px]" : "text-[18px] leading-6"}
//                                         caption={isGlobalScope && hasUpcomingAssessment ? `${nextAssessmentCaption} · ${subscriptionType}` : nextAssessmentCaption}
//                                     />
//                                 )}
//                             </>
//                         )}
//                     </div>
//                 </section>

//                 <section className="rounded-2xl border border-gray-100 bg-white p-5 pb-6">
//                     <div className="mb-4 flex items-center justify-between gap-3">
//                         <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
//                             Subject Breakdown
//                         </h2>

//                         <span className="text-[10px] font-medium text-gray-400">
//                             {isGlobalScope
//                                 ? "Same-year global benchmark"
//                                 : "Same-year institute benchmark"}
//                         </span>
//                     </div>

//                     <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
//                         <SectionComparisonPanel
//                             loading={
//                                 comparisonLoading
//                             }
//                             data={
//                                 comparisonData
//                             }
//                             error={
//                                 comparisonError
//                             }
//                             comparisonScope={
//                                 comparisonScope
//                             }
//                         />

//                         <ScoreTrendPanel
//                             loading={
//                                 timelineLoading
//                             }
//                             data={
//                                 timelineData
//                             }
//                             error={
//                                 timelineError
//                             }
//                             comparisonScope={
//                                 comparisonScope
//                             }
//                         />
//                     </div>
//                 </section>

//                 <section className="mt-5 rounded-2xl border border-gray-100 bg-white p-5 pb-6">
//                     <div className="mb-4 flex items-center justify-between gap-3">
//                         <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
//                             Assessment Timeline
//                         </h2>

//                         <span className="text-[10px] font-medium text-gray-400">
//                             {isGlobalScope
//                                 ? "Global comparison"
//                                 : subscriptionType}
//                         </span>
//                     </div>

//                     <AssessmentHistoryTimeline
//                         key={`assessment-history-${comparisonScope}`}
//                         data={
//                             assessmentHistoryData
//                         }
//                         loading={
//                             assessmentHistoryLoading
//                         }
//                         error={
//                             assessmentHistoryError
//                         }
//                         instituteName={
//                             subscriptionType
//                         }
//                         comparisonScope={
//                             comparisonScope
//                         }
//                     />
//                 </section>

//                 <section className="mt-5 rounded-2xl border border-gray-100 bg-gray-50/60 p-5 pb-6">
//                     <div className="mb-4 flex items-center justify-between gap-3">
//                         <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
//                             Subject Areas
//                         </h2>

//                         <span className="text-[10px] font-medium text-gray-400">
//                             {isGlobalScope
//                                 ? "Compared globally"
//                                 : "Compared within institute"}
//                         </span>
//                     </div>

//                     <SubjectAreasAccordion
//                         key={`subject-areas-${comparisonScope}-${selectedInstituteId || "none"}`}
//                         instituteId={
//                             selectedInstituteId
//                         }
//                         comparisonScope={
//                             comparisonScope
//                         }
//                         globalSubjectNames={
//                             globalSubjectNames
//                         }
//                     />
//                 </section>
//             </div>
//         </RootLayout>
//     )
// }

// export default StudentDashboardV2

import { useEffect, useMemo, useState } from "react"
import {
    FiEdit3,
    FiTarget,
    FiCompass,
    FiCalendar,
    FiBarChart2,
    FiTrendingUp,
    FiChevronDown,
    FiInfo,
    FiClock,
    FiChevronRight,
    FiGlobe,
    FiHome,
} from "react-icons/fi"
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts"
import RootLayout from "../../../components/RootLayout"
import {
    fetchStudentPri,
    fetchStudentPlatformAveragePri,
    fetchStudentSectionComparison,
    fetchStudentPerformanceTimeLine,
    fetchNonCodingSubjects,
    fetchStudentSubjectPerformance,
    fetchStudentAssessmentTimeline,
    fetchStudentExamSubjectPerformance,
    fetchStudentGlobalYearPlatformAveragePri,
    fetchStudentGlobalSectionComparison,
    fetchStudentGlobalPerformanceTimeLine,
    fetchStudentGlobalSubjectPerformance,
    fetchStudentGlobalAssessmentTimeline,
    fetchStudentGlobalExamSubjectPerformance,
    fetchStudentSelfPriInTen,
    fetchStudentSubjectWriteups,
} from "../../../api/dashboard-v2"
import StudentPriBadge from "./StudentPriBadge"

const FALLBACKS = {
    subscriptionType: "Institute unavailable",
    department: "Department unavailable",
}

const TONE_STYLES = {
    green: {
        card: "bg-emerald-50",
        icon: "bg-emerald-500",
        label: "text-emerald-600",
    },
    blue: {
        card: "bg-indigo-50",
        icon: "bg-indigo-500",
        label: "text-indigo-500",
    },
    gray: {
        card: "border border-gray-200 bg-gray-50",
        icon: "bg-gray-400",
        label: "text-gray-500",
    },
    orange: {
        card: "bg-orange-50",
        icon: "bg-orange-500",
        label: "text-orange-500",
    },
}

const ASSESSMENT_COLORS = [
    { accent: "#7c3aed", tint: "#f5f3ff" },
    { accent: "#c026d3", tint: "#fdf4ff" },
    { accent: "#0891b2", tint: "#ecfeff" },
    { accent: "#4f46e5", tint: "#eef2ff" },
    { accent: "#db2777", tint: "#fdf2f8" },
    { accent: "#9333ea", tint: "#faf5ff" },
    { accent: "#0f766e", tint: "#f0fdfa" },
]

const Shimmer = ({ className = "" }) => (
    <div
        className={`relative overflow-hidden rounded-md bg-gray-200 ${className}`}
    >
        <div className="absolute inset-0 -translate-x-full animate-[sd-shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
)

const normalizeResponse = (response) =>
    response?.data ?? response ?? {}

const normalizeText = (value) =>
    String(value ?? "")
        .trim()
        .toLowerCase()

const normalizeNumber = (
    value,
    fallback = 0
) => {
    const parsed = Number(value)

    return Number.isFinite(parsed)
        ? parsed
        : fallback
}

const readMetric = (value) => {
    if (value === null || value === undefined || value === "") return null
    const number = Number(value)
    return Number.isFinite(number) ? number : null
}

const formatMetric = (value, suffix = "") => {
    const number = readMetric(value)
    return number === null ? "N/A" : `${formatPercentage(number)}${suffix}`
}

const ApiErrorCard = ({ title, message }) => (
    <div role="alert" className="flex min-h-[120px] flex-col justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-red-700">
            <FiInfo /> {title}
        </div>
        <p className="text-[12px] leading-5 text-red-600">{message || "Unable to load this section. Please try refreshing."}</p>
    </div>
)

const roundToTwoDecimals = (value) => {
    const numberValue =
        normalizeNumber(value, 0)

    return (
        Math.round(
            (
                numberValue +
                Number.EPSILON
            ) * 100
        ) / 100
    )
}

const clampPercentage = (value) => {
    const numberValue = Number(value)

    if (!Number.isFinite(numberValue)) {
        return 0
    }

    return Math.max(
        0,
        Math.min(100, numberValue)
    )
}

const parsePercentage = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return 0
    }

    const parsedValue =
        Number.parseFloat(
            String(value)
                .replace("%", "")
                .trim()
        )

    return Number.isFinite(parsedValue)
        ? clampPercentage(parsedValue)
        : 0
}

/*
 * Uses the percentage already returned by the API. Only when that
 * percentage is missing/null does it fall back to marks / total_marks
 * (both of which exist in the same response rows). Never throws and
 * never divides by zero.
 */
const resolvePercentage = (
    percentage,
    obtainedMarks,
    totalMarks
) => {
    if (
        percentage !== null &&
        percentage !== undefined &&
        percentage !== ""
    ) {
        return parsePercentage(percentage)
    }

    const obtained = readMetric(obtainedMarks)
    const total = readMetric(totalMarks)

    if (
        obtained === null ||
        total === null ||
        total <= 0
    ) {
        return 0
    }

    return clampPercentage(
        roundToTwoDecimals(
            (obtained / total) * 100
        )
    )
}

const formatPercentage = (value) => {
    const numberValue = Number(value)

    if (!Number.isFinite(numberValue)) {
        return "0"
    }

    return Number.isInteger(numberValue)
        ? String(numberValue)
        : numberValue
            .toFixed(2)
            .replace(/\.?0+$/, "")
}

const truncateText = (
    value,
    maxLength = 16
) => {
    const text = String(value || "")

    if (text.length <= maxLength) {
        return text
    }

    return `${text.slice(
        0,
        maxLength
    )}…`
}

const formatTimelineDate = (value) => {
    if (!value) {
        return ""
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return ""
    }

    return new Intl.DateTimeFormat(
        "en-US",
        {
            month: "short",
            day: "numeric",
        }
    ).format(date)
}

const formatAssessmentDateTime = (
    value
) => {
    if (!value) {
        return "N/A"
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return "N/A"
    }

    return new Intl.DateTimeFormat(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        }
    ).format(date)
}

const safelyParseUserData = () => {
    try {
        const storedUserData =
            localStorage.getItem(
                "userData"
            )

        if (!storedUserData) {
            return null
        }

        return JSON.parse(
            storedUserData
        )
    } catch (error) {
        console.error(
            "Failed to parse userData from localStorage:",
            error
        )

        return null
    }
}

const getDaysCaption = (
    daysLeft
) => {
    const normalizedDays =
        normalizeNumber(
            daysLeft,
            0
        )

    if (normalizedDays === 0) {
        return "Today"
    }

    if (normalizedDays === 1) {
        return "1 Day"
    }

    return `${normalizedDays} Days`
}

/*
 * A subject is "coding" when its lowercased/trimmed name is "coding"
 * (or it is explicitly flagged is_coding).
 */
const isCodingSubjectEntry = (subject) =>
    subject?.is_coding === true ||
    normalizeText(
        subject?.subject_name ||
        subject?.name ||
        ""
    ) === "coding"

/*
 * Safely extracts the writeup notes from the subject-writeups API.
 *
 * Handles both shapes the API helper may return:
 *   1. { success, message, data: { primary_subject, notes: [...] } }
 *   2. { primary_subject, notes: [...] }   (already unwrapped)
 *
 * Throws if the API explicitly reports success: false.
 */
const parseSubjectWriteups = (response) => {
    if (
        response?.success === false ||
        response?.data?.success === false
    ) {
        throw new Error(
            response?.message ||
            response?.data?.message ||
            "Subject notes could not be loaded."
        )
    }

    let payload = response

    for (let depth = 0; depth < 3; depth += 1) {
        if (Array.isArray(payload?.notes)) {
            break
        }

        payload = payload?.data
    }

    const rawNotes = Array.isArray(payload?.notes)
        ? payload.notes
        : []

    return rawNotes
        .map((note) => ({
            secondary_subject: String(
                note?.secondary_subject ??
                note?.level2_name ??
                ""
            ).trim(),
            writeup: String(
                note?.writeup ?? ""
            ).trim(),
        }))
        .filter((note) => note.writeup)
}

const StatCardSkeleton = () => (
    <div className="flex min-h-[120px] flex-col gap-2.5 rounded-2xl border border-gray-100 bg-gray-50 p-4">
        <div className="flex items-center gap-2.5">
            <Shimmer className="h-[30px] w-[30px] rounded-[9px]" />
            <Shimmer className="h-3 w-3/5" />
        </div>

        <Shimmer className="mt-1 h-6 w-1/2" />
        <Shimmer className="h-[11px] w-3/4" />
    </div>
)

const StatCard = ({
    tone,
    icon,
    label,
    value,
    caption,
    captionClass,
    valueClass,
    captionNode,
}) => {
    const styles =
        TONE_STYLES[tone] ||
        TONE_STYLES.gray

    return (
        <div
            className={`flex min-h-[120px] flex-col gap-2.5 rounded-2xl p-4 ${styles.card}`}
        >
            <div className="flex items-center gap-2.5">
                <div
                    className={`flex h-[30px] w-[30px] min-w-[30px] items-center justify-center rounded-[9px] text-[15px] text-white ${styles.icon}`}
                >
                    {icon}
                </div>

                <span
                    className={`text-[13px] font-semibold ${styles.label}`}
                >
                    {label}
                </span>
            </div>

            <div
                className={`font-bold tracking-tight text-gray-900 ${valueClass ||
                    "text-[26px]"
                    }`}
            >
                {value}
            </div>

            {captionNode ? (
                captionNode
            ) : (
                <div
                    className={`text-[12.5px] ${captionClass ||
                        "text-gray-500"
                        }`}
                >
                    {caption}
                </div>
            )}
        </div>
    )
}

const GradedPracticeCaption = ({
    gradedCount,
    practiceCount,
}) => (
    <div className="flex items-center gap-2 text-[11px] text-gray-500">
        <span className="whitespace-nowrap">
            <span className="font-semibold text-gray-700">
                {gradedCount}
            </span>{" "}
            Graded
        </span>

        <span className="h-3 w-px shrink-0 bg-gray-300" />

        <span className="whitespace-nowrap">
            <span className="font-semibold text-gray-700">
                {practiceCount}
            </span>{" "}
            Practice
        </span>
    </div>
)

const ChartPanelSkeleton = ({
    title,
}) => (
    <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 sm:p-5">
        <div className="mb-5 text-[13px] font-semibold text-gray-700">
            {title}
        </div>

        <div className="flex flex-col gap-4">
            {[1, 2, 3, 4].map(
                (item) => (
                    <div
                        key={item}
                        className="grid grid-cols-[90px_minmax(0,1fr)_76px] items-center gap-3"
                    >
                        <Shimmer className="h-3 w-full" />
                        <Shimmer className="h-3 w-full rounded-full" />
                        <Shimmer className="h-3 w-full" />
                    </div>
                )
            )}
        </div>
    </div>
)

const ComparisonLegend = ({
    platformLabel = "Platform Avg",
}) => (
    <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-500">
        <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[4px] bg-orange-500" />
            <span>{platformLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[4px] bg-blue-600" />
            <span>My Avg</span>
        </div>
    </div>
)
const ComparisonRow = ({
    item,
}) => {
    const platformPercentage =
        clampPercentage(
            item?.platform_percentage
        )

    const studentPercentage =
        clampPercentage(
            item?.student_percentage
        )

    const subjectName =
        item?.subject ||
        item?.level1_name ||
        item?.section_name ||
        "Subject"

    const smallerPercentage =
        Math.min(
            platformPercentage,
            studentPercentage
        )

    const largerPercentage =
        Math.max(
            platformPercentage,
            studentPercentage
        )

    const excessPercentage =
        Math.max(
            0,
            largerPercentage -
            smallerPercentage
        )

    const platformIsSmaller =
        platformPercentage <=
        studentPercentage

    const smallerBarClass =
        platformIsSmaller
            ? "bg-orange-500"
            : "bg-blue-600"

    const excessBarClass =
        platformIsSmaller
            ? "bg-blue-600"
            : "bg-orange-500"

    const hasExcess =
        excessPercentage > 0

    return (
        <div className="grid grid-cols-[88px_minmax(0,1fr)_88px] items-center gap-3 sm:grid-cols-[145px_minmax(0,1fr)_108px]">
            <div
                className="truncate text-[12px] font-medium text-gray-600"
                title={subjectName}
            >
                {subjectName}
            </div>

            <div className="relative h-[11px] overflow-hidden rounded-full bg-gray-300">
                {smallerPercentage > 0 ? (
                    <div
                        className={`absolute inset-y-0 left-0 transition-[width] duration-500 ${smallerBarClass} ${hasExcess
                            ? "rounded-l-full"
                            : "rounded-full"
                            }`}
                        style={{
                            width: `${smallerPercentage}%`,
                        }}
                    />
                ) : null}

                {hasExcess ? (
                    <div
                        className={`absolute inset-y-0 rounded-r-full transition-[left,width] duration-500 ${excessBarClass}`}
                        style={{
                            left: `${smallerPercentage}%`,
                            width: `${excessPercentage}%`,
                        }}
                    />
                ) : null}
            </div>

            <div className="whitespace-nowrap text-right text-[11px] font-semibold">
                <span className="text-orange-500">
                    {formatPercentage(
                        platformPercentage
                    )}
                    %
                </span>

                <span className="mx-1 text-gray-400">
                    vs
                </span>

                <span className="text-blue-600">
                    {formatPercentage(
                        studentPercentage
                    )}
                    %
                </span>
            </div>
        </div>
    )
}

const SectionComparisonPanel = ({
    loading,
    data,
    error,
    comparisonScope = "institute",
}) => {
    if (loading) {
        return (
            <ChartPanelSkeleton
                title={
                    comparisonScope === "global"
                        ? "My Average Vs Global Average"
                        : "My Average Vs Institute Average"
                }
            />
        )
    }

    const comparison =
        Array.isArray(
            data?.comparison
        )
            ? data.comparison
            : []

    const platformLabel =
        comparisonScope === "global"
            ? "Global Avg"
            : "Institute Avg"

    return (
        <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-4 sm:p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gray-400 text-gray-500">
                        <FiBarChart2 className="text-[11px]" />
                    </span>

                    <h3 className="text-[13px] font-semibold text-gray-700">
                        {comparisonScope === "global"
                            ? "My Average Vs Global Average"
                            : "My Average Vs Institute Average"}
                    </h3>
                </div>

                <ComparisonLegend
                    platformLabel={
                        platformLabel
                    }
                />
            </div>

            {error ? (
                <div className="flex min-h-[145px] items-center justify-center rounded-lg border border-dashed border-red-200 bg-white px-4 text-center text-sm text-red-500">
                    {error}
                </div>
            ) : comparison.length ? (
                <div className="flex flex-col gap-4">
                    {comparison.map(
                        (
                            item,
                            index
                        ) => (
                            <ComparisonRow
                                key={`${item?.subject ||
                                    item?.level1_name ||
                                    item?.section_name ||
                                    "subject"
                                    }-${index}`}
                                item={item}
                            />
                        )
                    )}
                </div>
            ) : (
                <div className="flex min-h-[145px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-4 text-center text-sm text-gray-500">
                    Subject comparison data is not available yet.
                </div>
            )}
        </div>
    )
}
const TimelineTooltip = ({
    active,
    payload,
    platformLabel = "Platform",
}) => {
    if (
        !active ||
        !Array.isArray(payload) ||
        !payload.length
    ) {
        return null
    }

    const item =
        payload[0]?.payload || {}

    return (
        <div className="min-w-[190px] rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-lg">
            <p className="mb-1 truncate text-xs font-semibold text-gray-800">
                {item.test_name ||
                    "Assessment"}
            </p>

            {item.participated_date ? (
                <p className="mb-2 text-[10px] text-gray-400">
                    {item.participated_date}
                </p>
            ) : null}

            <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-5">
                    <span className="text-gray-500">
                        My Performance
                    </span>

                    <span className="font-semibold text-blue-600">
                        {formatPercentage(
                            item.student
                        )}
                        %
                    </span>
                </div>

                <div className="flex items-center justify-between gap-5">
                    <span className="text-gray-500">
                        {platformLabel}
                    </span>

                    <span className="font-semibold text-orange-500">
                        {formatPercentage(
                            item.platform
                        )}
                        %
                    </span>
                </div>
            </div>
        </div>
    )
}
const TimelineLegend = ({
    platformLabel = "Platform Average",
}) => (
    <div className="flex items-center justify-center gap-5 pt-1 text-[11px] text-gray-500">
        <div className="flex items-center gap-1.5">
            <span className="h-[3px] w-5 rounded-full bg-blue-600" />
            <span>
                My Performance
            </span>
        </div>

        <div className="flex items-center gap-1.5">
            <span className="h-[3px] w-5 rounded-full bg-orange-500" />
            <span>
                {platformLabel}
            </span>
        </div>
    </div>
)
const ScoreTrendXAxisTick = ({ x, y, payload, index, chartData = [] }) => {
    const rotated = chartData.length > 3
    const assessment = chartData[index]
    const fullName = assessment?.full_label || payload?.value || "Assessment"

    return (
        <g transform={`translate(${x},${y})`}>
            <g transform={rotated ? "rotate(-25)" : undefined}>
                <title>{fullName}</title>
                <text
                    x={0}
                    y={0}
                    dy={16}
                    textAnchor={rotated ? "end" : "middle"}
                    fill="#374151"
                    fontSize={12}
                    fontWeight={600}
                    style={{ cursor: "help", pointerEvents: "all" }}
                >
                    {payload?.value || "Assessment"}
                </text>
            </g>
        </g>
    )
}

const ScoreTrendPanel = ({
    loading,
    data,
    error,
    comparisonScope = "institute",
}) => {
    const platformLabel =
        comparisonScope === "global"
            ? "Global Average"
            : "Institute Average"

    const chartData = useMemo(
        () => {
            const rows =
                Array.isArray(data)
                    ? data
                    : Array.isArray(
                        data?.timeline
                    )
                        ? data.timeline
                        : Array.isArray(
                            data?.data
                        )
                            ? data.data
                            : []

            return rows.map(
                (
                    item,
                    index
                ) => ({
                    point_id: `${item?.test_id ||
                        "test"
                        }-${item?.schedule_id ||
                        index
                        }`,

                    label:
                        truncateText(
                            item?.test_name ||
                            `Test ${index +
                            1
                            }`,
                            13
                        ),

                    full_label:
                        item?.test_name ||
                        `Test ${index +
                        1
                        }`,

                    test_name:
                        item?.test_name ||
                        `Test ${index +
                        1
                        }`,

                    test_id:
                        item?.test_id,

                    schedule_id:
                        item?.schedule_id,

                    student:
                        parsePercentage(
                            item?.student_performance ??
                            item?.student_percentage
                        ),

                    platform:
                        parsePercentage(
                            item?.platform_percentage
                        ),

                    participated_at:
                        item?.student_participated_at,

                    participated_date:
                        formatTimelineDate(
                            item?.student_participated_at
                        ),
                })
            )
        },
        [data]
    )

    if (loading) {
        return (
            <ChartPanelSkeleton title="Score Trend" />
        )
    }

    return (
        <div className="rounded-xl border border-gray-100 bg-gray-50/80 p-4 sm:p-5">
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gray-400 text-gray-500">
                        <FiTrendingUp className="text-[11px]" />
                    </span>

                    <h3 className="text-[13px] font-semibold text-gray-700">
                        Score Trend
                    </h3>
                </div>

                {chartData.length ? (
                    <span className="text-[10px] text-gray-400">
                        {chartData.length} graded{" "}
                        {chartData.length ===
                            1
                            ? "assessment"
                            : "assessments"}
                    </span>
                ) : null}
            </div>

            {error ? (
                <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-red-200 bg-white px-4 text-center text-sm text-red-500">
                    {error}
                </div>
            ) : chartData.length ? (
                <div className="w-full min-w-0 overflow-x-auto pb-1">
                    <div className="h-[290px]" style={{ minWidth: `${Math.max(380, chartData.length * 96)}px` }}>
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <LineChart
                                data={
                                    chartData
                                }
                                margin={{
                                    top: 15,
                                    right: 22,
                                    left: 4,
                                    bottom: 26,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="4 5"
                                    vertical
                                    horizontal
                                    stroke="#e5e7eb"
                                />

                                <XAxis
                                    dataKey="label"
                                    padding={{ left: 38, right: 38 }}
                                    tickMargin={12}
                                    tick={<ScoreTrendXAxisTick chartData={chartData} />}
                                    tickLine={false}
                                    axisLine={{
                                        stroke: "#d1d5db",
                                    }}
                                    interval={0}
                                    height={
                                        chartData.length >
                                            3
                                            ? 64
                                            : 42
                                    }
                                />

                                <YAxis
                                    domain={[
                                        0,
                                        100,
                                    ]}
                                    ticks={[
                                        0,
                                        20,
                                        40,
                                        60,
                                        80,
                                        100,
                                    ]}
                                    tickFormatter={(
                                        value
                                    ) =>
                                        `${value}%`
                                    }
                                    tick={{
                                        fill: "#9ca3af",
                                        fontSize: 10,
                                    }}
                                    tickLine={false}
                                    axisLine={false}
                                    width={46}
                                />

                                <Tooltip
                                    content={
                                        <TimelineTooltip
                                            platformLabel={
                                                platformLabel
                                            }
                                        />
                                    }
                                    cursor={{
                                        stroke: "#9ca3af",
                                        strokeWidth: 1,
                                        strokeDasharray:
                                            "5 5",
                                    }}
                                />

                                <Legend
                                    content={
                                        <TimelineLegend
                                            platformLabel={
                                                platformLabel
                                            }
                                        />
                                    }
                                />

                                <Line
                                    type="monotone"
                                    dataKey="student"
                                    name="My Performance"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    dot={{
                                        r: 4,
                                        fill: "#2563eb",
                                        stroke: "#ffffff",
                                        strokeWidth:
                                            2,
                                    }}
                                    activeDot={{
                                        r: 6,
                                        fill: "#2563eb",
                                        stroke: "#ffffff",
                                        strokeWidth:
                                            2,
                                    }}
                                    connectNulls
                                />

                                <Line
                                    type="monotone"
                                    dataKey="platform"
                                    name={
                                        platformLabel
                                    }
                                    stroke="#f97316"
                                    strokeWidth={3}
                                    dot={{
                                        r: 4,
                                        fill: "#f97316",
                                        stroke: "#ffffff",
                                        strokeWidth:
                                            2,
                                    }}
                                    activeDot={{
                                        r: 6,
                                        fill: "#f97316",
                                        stroke: "#ffffff",
                                        strokeWidth:
                                            2,
                                    }}
                                    connectNulls
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            ) : (
                <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-4 text-center text-sm text-gray-500">
                    Performance timeline data is not available yet.
                </div>
            )}
        </div>
    )
}
const SubjectDetailSkeleton = () => (
    <div className="grid gap-4 p-4 lg:grid-cols-2">
        <Shimmer className="h-[210px] w-full" />
        <Shimmer className="h-[210px] w-full" />
    </div>
)

const SubjectTrendTooltip = ({
    active,
    payload,
    platformLabel = "Platform",
}) => {
    if (
        !active ||
        !payload?.length
    ) {
        return null
    }

    const item =
        payload[0]?.payload || {}

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-3 text-xs shadow-lg">
            <div className="mb-2 max-w-[190px] truncate font-semibold text-gray-800">
                {item.fullName}
            </div>

            <div className="text-blue-600">
                My score:{" "}
                {formatPercentage(
                    item.student
                )}
                %
            </div>

            <div className="text-orange-500">
                {platformLabel}:{" "}
                {formatPercentage(
                    item.platform
                )}
                %
            </div>
        </div>
    )
}
const MetricBox = ({ title, value, caption }) => (
    <div className="flex aspect-square min-w-0 flex-col justify-between self-start rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-3.5">
        <div className="flex min-w-0 items-center gap-1 text-[10px] font-semibold text-gray-600 whitespace-nowrap">
            <FiTarget className="shrink-0" />
            <span className="truncate" title={title}>{title}</span>
        </div>
        <div className="whitespace-nowrap text-[clamp(15px,1.7vw,23px)] font-bold leading-none tracking-tight text-gray-900" title={String(value)}>
            {value}
        </div>
        <div className="truncate whitespace-nowrap text-[9px] text-gray-500" title={caption}>
            {caption}
        </div>
    </div>
)

/*
 * Dynamic notes panel for NON-CODING subjects.
 *
 * Data comes from the subject-writeups API:
 *   notes: [{ secondary_subject, writeup }]
 *
 * `state` shape: { loading: boolean, notes: array, error: string|null }
 */
const SubjectNotesPanel = ({ state }) => {
    const loading = state?.loading === true
    const error = state?.error || null
    const notes = Array.isArray(state?.notes)
        ? state.notes
        : []

    return (
        <div className="flex min-h-0 flex-col rounded-xl border border-blue-300 bg-blue-50 p-4">
            <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-700">
                    <FiInfo />

                    Notes
                </div>

                {!loading && !error && notes.length ? (
                    <span className="rounded-full border border-blue-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-blue-600">
                        {notes.length}{" "}
                        {notes.length === 1
                            ? "note"
                            : "notes"}
                    </span>
                ) : null}
            </div>

            {loading ? (
                <div className="space-y-3" aria-busy="true">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="flex items-start gap-2.5"
                        >
                            <Shimmer className="h-5 w-5 shrink-0 rounded-full" />

                            <div className="min-w-0 flex-1 space-y-1.5">
                                <Shimmer className="h-2.5 w-1/3" />
                                <Shimmer className="h-2.5 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : error ? (
                <div
                    role="alert"
                    className="flex min-h-[82px] items-center justify-center rounded-lg border border-dashed border-red-200 bg-white/70 px-4 text-center text-[11px] leading-5 text-red-500"
                >
                    {error}
                </div>
            ) : notes.length ? (
                <div className="coding-remarks-scroll max-h-[180px] min-h-0 overflow-y-auto overscroll-contain pr-2">
                    <ol className="space-y-3">
                        {notes.map((note, index) => (
                            <li
                                key={`subject-note-${note.secondary_subject || "note"}-${index}`}
                                className="flex items-start gap-2.5"
                            >
                                <span className="mt-[1px] flex h-5 min-h-5 w-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                                    {index + 1}
                                </span>

                                <span className="min-w-0 break-words text-[11px] leading-[17px] text-gray-600">
                                    {note.secondary_subject ? (
                                        <span className="mb-0.5 block text-[11px] font-semibold text-gray-800">
                                            {note.secondary_subject}
                                        </span>
                                    ) : null}

                                    {note.writeup}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>
            ) : (
                <div className="flex min-h-[82px] items-center justify-center rounded-lg border border-dashed border-blue-200 bg-white/60 px-4 text-center text-[11px] leading-5 text-gray-500">
                    Notes are not available for this subject yet.
                </div>
            )}
        </div>
    )
}

const SubjectExpandedContent = ({
    subject,
    response,
    loading,
    error,
    comparisonScope = "institute",
    writeupState = null,
}) => {
    const platformLabel =
        comparisonScope === "global"
            ? "Global"
            : "Institute"

    const responsePayload =
        useMemo(
            () =>
                normalizeResponse(
                    response
                ),
            [response]
        )

    const subjectName =
        String(
            subject?.subject_name ||
            subject?.name ||
            responsePayload?.subject ||
            ""
        ).trim()

    const isCodingSubject =
        subject?.is_coding === true ||
        normalizeText(subjectName) ===
        "coding" ||
        responsePayload?.is_coding ===
        true ||
        normalizeText(
            responsePayload?.subject
        ) === "coding"

    /*
     * Coding remarks returned from:
     *
     * student_institute_coding_remarks
     *
     * Expected API format:
     *
     * coding_remarks: [
     *     "...",
     *     "...",
     *     "..."
     * ]
     *
     * No artificial limit is applied.
     */
    const codingRemarks =
        useMemo(() => {
            if (!isCodingSubject) {
                return []
            }

            const rawRemarks =
                responsePayload
                    ?.coding_remarks

            if (
                Array.isArray(
                    rawRemarks
                )
            ) {
                return rawRemarks
                    .map(
                        (remark) =>
                            String(
                                remark ??
                                ""
                            ).trim()
                    )
                    .filter(Boolean)
            }

            /*
             * Defensive fallback in case an older API
             * accidentally returns the JSON as a string.
             */
            if (
                typeof rawRemarks ===
                "string" &&
                rawRemarks.trim()
            ) {
                try {
                    const parsed =
                        JSON.parse(
                            rawRemarks
                        )

                    if (
                        Array.isArray(
                            parsed
                        )
                    ) {
                        return parsed
                            .map(
                                (
                                    remark
                                ) =>
                                    String(
                                        remark ??
                                        ""
                                    ).trim()
                            )
                            .filter(
                                Boolean
                            )
                    }

                    if (
                        Array.isArray(
                            parsed
                                ?.summary
                        )
                    ) {
                        return parsed
                            .summary
                            .map(
                                (
                                    remark
                                ) =>
                                    String(
                                        remark ??
                                        ""
                                    ).trim()
                            )
                            .filter(
                                Boolean
                            )
                    }
                } catch (
                parseError
                ) {
                    console.warn(
                        "Failed to parse coding remarks:",
                        parseError
                    )
                }
            }

            return []
        }, [
            isCodingSubject,
            responsePayload,
        ])

    const performance =
        useMemo(() => {
            return Array.isArray(
                responsePayload?.performance
            )
                ? responsePayload.performance
                : Array.isArray(
                    responsePayload
                )
                    ? responsePayload
                    : []
        }, [
            responsePayload,
        ])

    const chartData =
        useMemo(
            () =>
                performance.map(
                    (
                        item,
                        index
                    ) => ({
                        label:
                            `A${index + 1}`,

                        fullName:
                            item?.test_name ||
                            `Assessment ${index + 1}`,

                        student:
                            parsePercentage(
                                item
                                    ?.student_percentage
                            ),

                        platform:
                            parsePercentage(
                                item
                                    ?.platform_percentage
                            ),
                    })
                ),
            [
                performance,
            ]
        )

    const best =
        useMemo(
            () =>
                performance.reduce(
                    (
                        current,
                        item
                    ) => {
                        if (!current) {
                            return item
                        }

                        return parsePercentage(
                            item
                                ?.student_percentage
                        ) >
                            parsePercentage(
                                current
                                    ?.student_percentage
                            )
                            ? item
                            : current
                    },
                    null
                ),
            [
                performance,
            ]
        )

    const bestStudent =
        parsePercentage(
            best?.student_percentage
        )

    const bestPlatform =
        parsePercentage(
            best?.platform_percentage
        )

    const bestDifference =
        roundToTwoDecimals(
            bestStudent -
            bestPlatform
        )

    const trendValue =
        useMemo(() => {
            const rawTrend =
                responsePayload
                    ?.trend ??
                responsePayload
                    ?.trend_value ??
                responsePayload
                    ?.score_trend ??
                best?.trend ??
                best?.trend_value ??
                null

            const extracted =
                rawTrend &&
                    typeof rawTrend ===
                    "object"
                    ? rawTrend.value ??
                    rawTrend.points ??
                    null
                    : rawTrend

            if (
                extracted ===
                null ||
                extracted ===
                undefined ||
                extracted ===
                ""
            ) {
                return "N/A"
            }

            if (
                typeof extracted ===
                "number"
            ) {
                return `${extracted > 0
                    ? "+"
                    : ""
                    }${formatPercentage(
                        extracted
                    )}pts`
            }

            return String(
                extracted
            )
        }, [
            responsePayload,
            best,
        ])

    /*
     * Exam-wise subject performance.
     *
     * One entry per exam/test in `performance`. Each exam gets its own
     * grouped bar chart (Student vs Platform/Global):
     *   - when the exam has `sub_analysis` rows, every sub-area of the
     *     subject is shown as a separate bar group;
     *   - otherwise the subject itself (exam-level percentages) is shown
     *     as a single bar group.
     * Percentages come straight from the API; marks/total_marks are only
     * used as a fallback when a percentage is missing.
     */
    const examWiseCharts =
        useMemo(() => {
            const fallbackSubjectName =
                String(
                    responsePayload?.subject ||
                    subjectName ||
                    "Subject"
                ).trim() || "Subject"

            return performance
                .filter(
                    (test) =>
                        test &&
                        typeof test ===
                        "object"
                )
                .map(
                    (
                        test,
                        index
                    ) => {
                        const subAnalysis =
                            Array.isArray(
                                test?.sub_analysis
                            )
                                ? test.sub_analysis
                                : []

                        const buildRow = (
                            label,
                            source
                        ) => {
                            const student =
                                resolvePercentage(
                                    source?.student_percentage,
                                    source?.student_marks_obtained,
                                    source?.total_marks
                                )

                            const platform =
                                resolvePercentage(
                                    source?.platform_percentage,
                                    source?.platform_average_marks,
                                    source?.total_marks
                                )

                            const providedDifference =
                                readMetric(
                                    source?.difference
                                )

                            return {
                                subject:
                                    label,

                                student,

                                platform,

                                difference:
                                    providedDifference !==
                                        null
                                        ? roundToTwoDecimals(
                                            providedDifference
                                        )
                                        : roundToTwoDecimals(
                                            student -
                                            platform
                                        ),
                            }
                        }

                        const rows =
                            subAnalysis.length
                                ? subAnalysis.map(
                                    (
                                        row,
                                        rowIndex
                                    ) =>
                                        buildRow(
                                            String(
                                                row?.secondary_subject ||
                                                row?.level2_name ||
                                                `Sub-area ${rowIndex +
                                                1
                                                }`
                                            ).trim() ||
                                            `Sub-area ${rowIndex +
                                            1
                                            }`,
                                            row
                                        )
                                )
                                : [
                                    buildRow(
                                        fallbackSubjectName,
                                        test
                                    ),
                                ]

                        const maximumLabelLines =
                            Math.max(
                                1,
                                ...rows.map(
                                    (
                                        row
                                    ) =>
                                        splitSubjectLabelIntoLines(
                                            row.subject,
                                            15
                                        )
                                            .length
                                )
                            )

                        return {
                            key: `${test?.test_id ??
                                test?.exam_id ??
                                "test"
                                }-${test?.schedule_id ??
                                index
                                }`,

                            testName:
                                test?.test_name ||
                                `Assessment ${index +
                                1
                                }`,

                            participatedDate:
                                formatTimelineDate(
                                    test?.participated_at
                                ),

                            data: rows,

                            maximumLabelLines,
                        }
                    }
                )
        }, [
            performance,
            responsePayload,
            subjectName,
        ])

    const combinedSubAreaChartData =
        useMemo(() => {
            return examWiseCharts.flatMap((exam) =>
                exam.data.map((row, rowIndex) => ({
                    ...row,
                    testName: exam.testName,
                    testLabel: truncateText(exam.testName, 12),
                    testFullName: exam.testName,
                    subjectLabel: row.subject,
                    pointKey: `${exam.key}-${rowIndex}`,
                }))
            )
        }, [examWiseCharts])

    const subAreaTestGroups =
        useMemo(() => {
            let startIndex = 0

            return examWiseCharts.map((exam) => {
                const count = Math.max(1, exam.data.length)
                const group = {
                    key: exam.key,
                    testName: exam.testName,
                    startIndex,
                    count,
                }

                startIndex += count
                return group
            })
        }, [examWiseCharts])

    if (loading) {
        return (
            <SubjectDetailSkeleton />
        )
    }

    if (error) {
        return (
            <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {error}
            </div>
        )
    }

    if (!performance.length) {
        return (
            <div className="m-4 rounded-lg border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
                No published assessment performance is available for this subject.
            </div>
        )
    }

    return (
        <div className="border-t border-gray-100 p-4">
            {/*
             * Local scrollbar styling.
             *
             * Works without requiring Tailwind scrollbar plugin.
             * Shared by the coding insights list and the subject notes list.
             */}
            <style>{`
                .coding-remarks-scroll {
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }

                .coding-remarks-scroll::-webkit-scrollbar {
                    width: 5px;
                }

                .coding-remarks-scroll::-webkit-scrollbar-track {
                    background: transparent;
                }

                .coding-remarks-scroll::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 999px;
                }

                .coding-remarks-scroll::-webkit-scrollbar-thumb:hover {
                    background-color: #94a3b8;
                }
            `}</style>

            <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-600">
                        <FiTrendingUp />

                        Score Trend Across Assessments
                    </div>

                    <div className="h-[220px] min-w-0">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <LineChart
                                data={
                                    chartData
                                }
                                margin={{
                                    top: 10,
                                    right: 25,
                                    left: 0,
                                    bottom: 15,
                                }}
                            >
                                <CartesianGrid
                                    vertical={
                                        false
                                    }
                                    stroke="#d1d5db"
                                />

                                <XAxis
                                    dataKey="label"
                                    padding={{ left: 30, right: 30 }}
                                    interval={0}
                                    height={48}
                                    tickMargin={12}
                                    tick={{
                                        fill: "#374151",
                                        fontSize: 12,
                                        fontWeight: 600,
                                    }}
                                    tickLine={false}
                                    axisLine={{ stroke: "#9ca3af" }}
                                />

                                <YAxis
                                    domain={[
                                        0,
                                        100,
                                    ]}
                                    hide
                                />

                                <Tooltip
                                    content={
                                        <SubjectTrendTooltip
                                            platformLabel={
                                                platformLabel
                                            }
                                        />
                                    }
                                />

                                <Line
                                    type="monotone"
                                    dataKey="student"
                                    stroke="#2563eb"
                                    strokeWidth={
                                        2.5
                                    }
                                    dot={{
                                        r: 4,
                                        fill:
                                            "#2563eb",
                                    }}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="platform"
                                    stroke="#f59e0b"
                                    strokeWidth={
                                        2
                                    }
                                    strokeDasharray="5 4"
                                    dot={
                                        false
                                    }
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {examWiseCharts.length ? (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-600">
                                <FiBarChart2 />
                                Sub Area Breakdown Per Test
                            </div>

                            <ComparisonLegend
                                platformLabel={
                                    comparisonScope ===
                                        "global"
                                        ? "Global Avg"
                                        : "Institute Avg"
                                }
                            />
                        </div>

                        {combinedSubAreaChartData.length ? (
                            <div className="w-full overflow-x-auto pb-1">
                                <div
                                    className="h-[340px]"
                                    style={{
                                        minWidth: `${Math.max(520, combinedSubAreaChartData.length * 92)}px`,
                                    }}
                                >
                                    <div
                                        className="mb-1 grid items-stretch"
                                        style={{
                                            gridTemplateColumns: `repeat(${combinedSubAreaChartData.length}, minmax(0, 1fr))`,
                                            paddingLeft: "40px",
                                            paddingRight: "12px",
                                        }}
                                    >
                                        {subAreaTestGroups.map((group) => (
                                            <div
                                                key={group.key}
                                                className="border-b border-gray-200 px-2 pb-1 text-center"
                                                style={{
                                                    gridColumn: `span ${group.count} / span ${group.count}`,
                                                }}
                                            >
                                                <div className="truncate text-[10px] font-semibold text-gray-600">
                                                    {group.testName}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="h-[295px]">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <BarChart
                                                data={combinedSubAreaChartData}
                                                barCategoryGap="24%"
                                                barGap={3}
                                                margin={{
                                                    top: 8,
                                                    right: 12,
                                                    left: -8,
                                                    bottom: 12,
                                                }}
                                            >
                                                <CartesianGrid
                                                    strokeDasharray="4 5"
                                                    vertical={false}
                                                    stroke="#e5e7eb"
                                                />

                                                <XAxis
                                                    dataKey="subjectLabel"
                                                    interval={0}
                                                    height={62}
                                                    tickMargin={8}
                                                    tick={
                                                        <CombinedSubAreaXAxisTick />
                                                    }
                                                    tickLine={false}
                                                    axisLine={{
                                                        stroke: "#d1d5db",
                                                    }}
                                                />

                                                <YAxis
                                                    domain={[0, 100]}
                                                    ticks={[
                                                        0,
                                                        25,
                                                        50,
                                                        75,
                                                        100,
                                                    ]}
                                                    tickFormatter={(value) =>
                                                        `${value}%`
                                                    }
                                                    tick={{
                                                        fill: "#9ca3af",
                                                        fontSize: 9,
                                                    }}
                                                    tickLine={false}
                                                    axisLine={false}
                                                    width={40}
                                                />

                                                <Tooltip
                                                    content={
                                                        <AssessmentGroupedTooltip
                                                            platformLabel={
                                                                comparisonScope ===
                                                                    "global"
                                                                    ? "Global Average"
                                                                    : "Institute Average"
                                                            }
                                                        />
                                                    }
                                                    cursor={{
                                                        fill: "#f9fafb",
                                                    }}
                                                />

                                                <Bar
                                                    dataKey="student"
                                                    name="My Performance"
                                                    fill="#2563eb"
                                                    radius={[4, 4, 0, 0]}
                                                    maxBarSize={26}
                                                    animationDuration={550}
                                                />

                                                <Bar
                                                    dataKey="platform"
                                                    name={
                                                        comparisonScope ===
                                                            "global"
                                                            ? "Global Average"
                                                            : "Institute Average"
                                                    }
                                                    fill="#f97316"
                                                    radius={[4, 4, 0, 0]}
                                                    maxBarSize={26}
                                                    animationDuration={550}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed border-gray-200 bg-white px-4 text-center text-sm text-gray-500">
                                Sub-area performance data is not available yet.
                            </div>
                        )}
                    </div>
                ) : null}
            </div>

            <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
                <div className="grid min-w-0 grid-cols-3 items-start gap-2 sm:gap-3">
                    <MetricBox
                        title="Best Score"
                        value={`${formatPercentage(
                            bestStudent
                        )}%`}
                        caption={
                            best
                                ?.test_name ||
                            "Assessment"
                        }
                    />

                    <MetricBox
                        title="Vs Platform"
                        value={`${bestDifference >=
                            0
                            ? "+"
                            : ""
                            }${formatPercentage(
                                bestDifference
                            )}%`}
                        caption={
                            bestDifference >=
                                0
                                ? "Above Avg"
                                : "Below Avg"
                        }
                    />

                    <MetricBox
                        title="Trend"
                        value={
                            trendValue
                        }
                        caption={
                            trendValue ===
                                "N/A"
                                ? "Across assessments (Latest test vs Previous test)"
                                : "Across assessments (Latest test vs Previous test)"
                        }
                    />
                </div>

                {/*
                 * CODING:
                 *
                 * Show every coding remark received from API.
                 *
                 * NON-CODING:
                 *
                 * Show dynamic notes fetched from the subject-writeups API
                 * (one note per secondary subject).
                 */}
                {isCodingSubject ? (
                    <div className="flex min-h-0 flex-col rounded-xl border border-blue-300 bg-blue-50 p-4">
                        <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase text-gray-700">
                                <FiInfo />

                                Coding Insights
                            </div>

                            {codingRemarks.length ? (
                                <span className="rounded-full border border-blue-200 bg-white px-2 py-0.5 text-[9px] font-semibold text-blue-600">
                                    {
                                        codingRemarks.length
                                    }{" "}
                                    {codingRemarks.length ===
                                        1
                                        ? "point"
                                        : "points"}
                                </span>
                            ) : null}
                        </div>

                        {codingRemarks.length ? (
                            <div
                                className="coding-remarks-scroll max-h-[180px] min-h-0 overflow-y-auto overscroll-contain pr-2"
                            >
                                <ol className="space-y-3">
                                    {codingRemarks.map(
                                        (
                                            remark,
                                            index
                                        ) => (
                                            <li
                                                key={`coding-remark-${index}`}
                                                className="flex items-start gap-2.5"
                                            >
                                                <span className="mt-[1px] flex h-5 min-h-5 w-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                                                    {
                                                        index +
                                                        1
                                                    }
                                                </span>

                                                <span className="min-w-0 break-words text-[11px] leading-[17px] text-gray-600">
                                                    {
                                                        remark
                                                    }
                                                </span>
                                            </li>
                                        )
                                    )}
                                </ol>
                            </div>
                        ) : (
                            <div className="flex min-h-[82px] items-center justify-center rounded-lg border border-dashed border-blue-200 bg-white/60 px-4 text-center text-[11px] leading-5 text-gray-500">
                                Coding insights are not available yet.
                            </div>
                        )}
                    </div>
                ) : (
                    <SubjectNotesPanel state={writeupState} />
                )}
            </div>
        </div>
    )
}

const SubjectAreasAccordion = ({
    instituteId,
    comparisonScope = "institute",
    globalSubjectNames = [],
}) => {
    const [
        subjects,
        setSubjects,
    ] = useState([])

    const [
        openSubject,
        setOpenSubject,
    ] = useState(null)

    const [
        details,
        setDetails,
    ] = useState({})

    // Writeup notes per subject name: { [name]: { loading, notes, error } }
    const [
        writeups,
        setWriteups,
    ] = useState({})

    const [
        loading,
        setLoading,
    ] = useState(true)

    const [
        error,
        setError,
    ] = useState(null)

    useEffect(() => {
        setOpenSubject(null)
        setDetails({})
        setWriteups({})
    }, [
        comparisonScope,
        instituteId,
    ])

    useEffect(() => {
        let active = true

        if (!instituteId) {
            return undefined
        }

        const loadSubjects =
            async () => {
                try {
                    setLoading(
                        true
                    )

                    setError(null)

                    const response =
                        await fetchNonCodingSubjects(
                            instituteId
                        )

                    const payload =
                        normalizeResponse(
                            response
                        )

                    const rows =
                        Array.isArray(
                            payload
                        )
                            ? payload
                            : Array.isArray(
                                payload?.subjects
                            )
                                ? payload.subjects
                                : Array.isArray(
                                    payload?.data
                                )
                                    ? payload.data
                                    : []

                    if (!active) {
                        return
                    }

                    setSubjects([
                        {
                            subject_id:
                                "coding",
                            subject_name:
                                "Coding",
                            level_2_count:
                                0,
                            is_coding:
                                true,
                        },
                        ...rows.filter(
                            (row) =>
                                String(
                                    row?.subject_name ||
                                    row?.name ||
                                    ""
                                )
                                    .trim()
                                    .toLowerCase() !==
                                "coding"
                        ),
                    ])
                } catch (
                requestError
                ) {
                    if (active) {
                        setError(
                            requestError?.message ||
                            "Subjects could not be loaded."
                        )
                    }
                } finally {
                    if (active) {
                        setLoading(
                            false
                        )
                    }
                }
            }

        loadSubjects()

        return () => {
            active = false
        }
    }, [instituteId])

    /*
     * Builds the list of subjects to show, then moves the coding
     * subject (lowercased name === "coding") to the bottom while
     * keeping every other subject in its original order.
     */
    const displayedSubjects =
        useMemo(() => {
            const moveCodingToBottom =
                (list) => {
                    const nonCoding = []
                    const coding = []

                    for (const item of list) {
                        if (
                            isCodingSubjectEntry(
                                item
                            )
                        ) {
                            coding.push(item)
                        } else {
                            nonCoding.push(item)
                        }
                    }

                    return [
                        ...nonCoding,
                        ...coding,
                    ]
                }

            if (
                comparisonScope !== "global" ||
                !Array.isArray(
                    globalSubjectNames
                ) ||
                !globalSubjectNames.length
            ) {
                return moveCodingToBottom(
                    subjects
                )
            }

            const subjectMap =
                new Map()

            for (
                const subject of
                subjects
            ) {
                const name =
                    String(
                        subject?.subject_name ||
                        subject?.name ||
                        ""
                    ).trim()

                if (!name) {
                    continue
                }

                subjectMap.set(
                    normalizeText(name),
                    subject
                )
            }

            for (
                const globalSubjectName of
                globalSubjectNames
            ) {
                const name =
                    String(
                        globalSubjectName ||
                        ""
                    ).trim()

                if (!name) {
                    continue
                }

                const key =
                    normalizeText(name)

                if (
                    subjectMap.has(
                        key
                    )
                ) {
                    continue
                }

                subjectMap.set(
                    key,
                    {
                        subject_id:
                            `global-${key}`,

                        subject_name:
                            name,

                        level_2_count:
                            0,

                        is_coding:
                            key ===
                            "coding",
                    }
                )
            }

            return moveCodingToBottom(
                Array.from(
                    subjectMap.values()
                )
            )
        }, [
            subjects,
            comparisonScope,
            globalSubjectNames,
        ])

    /*
     * Fetches the writeup notes for a NON-CODING subject.
     * The subject name is passed as-is (it may contain spaces).
     */
    const loadWriteups =
        async (name) => {
            setWriteups(
                (previous) => ({
                    ...previous,

                    [name]: {
                        loading:
                            true,

                        notes:
                            [],

                        error:
                            null,
                    },
                })
            )

            try {
                const response =
                    await fetchStudentSubjectWriteups(
                        name
                    )

                const notes =
                    parseSubjectWriteups(
                        response
                    )

                setWriteups(
                    (previous) => ({
                        ...previous,

                        [name]: {
                            loading:
                                false,

                            notes,

                            error:
                                null,
                        },
                    })
                )
            } catch (
            requestError
            ) {
                console.error(
                    "Failed to load subject writeups:",
                    requestError
                )

                setWriteups(
                    (previous) => ({
                        ...previous,

                        [name]: {
                            loading:
                                false,

                            notes:
                                [],

                            error:
                                requestError?.message ||
                                "Subject notes could not be loaded.",
                        },
                    })
                )
            }
        }

    const toggleSubject =
        async (subject) => {
            const name =
                subject?.subject_name ||
                subject?.name

            if (
                openSubject === name
            ) {
                setOpenSubject(
                    null
                )

                return
            }

            setOpenSubject(
                name
            )

            // Notes are only for non-coding subjects.
            // Fetch once; retry automatically if the last attempt failed.
            if (
                !isCodingSubjectEntry(
                    subject
                ) &&
                (!writeups[name] ||
                    writeups[name]
                        .error)
            ) {
                loadWriteups(name)
            }

            if (
                details[name]
            ) {
                return
            }

            setDetails(
                (previous) => ({
                    ...previous,

                    [name]: {
                        loading:
                            true,

                        data: null,

                        error: null,
                    },
                })
            )

            try {
                const response =
                    comparisonScope === "global"
                        ? await fetchStudentGlobalSubjectPerformance(
                            name
                        )
                        : await fetchStudentSubjectPerformance(
                            instituteId,
                            name
                        )

                setDetails(
                    (previous) => ({
                        ...previous,

                        [name]: {
                            loading:
                                false,

                            data:
                                response,

                            error:
                                null,
                        },
                    })
                )
            } catch (
            requestError
            ) {
                setDetails(
                    (previous) => ({
                        ...previous,

                        [name]: {
                            loading:
                                false,

                            data: null,

                            error:
                                requestError?.message ||
                                "Subject performance could not be loaded.",
                        },
                    })
                )
            }
        }

    if (loading) {
        return (
            <div className="space-y-3">
                {[1, 2, 3].map(
                    (item) => (
                        <Shimmer
                            key={
                                item
                            }
                            className="h-[72px] w-full"
                        />
                    )
                )}
            </div>
        )
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {error}
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {displayedSubjects.map(
                (
                    subject,
                    index
                ) => {
                    const name =
                        subject?.subject_name ||
                        subject?.name ||
                        "Subject"

                    const expanded =
                        openSubject ===
                        name

                    const detail =
                        details[name] ||
                        {}

                    return (
                        <article
                            key={
                                subject?.subject_id ||
                                subject?.id ||
                                name
                            }
                            className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm"
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    toggleSubject(
                                        subject
                                    )
                                }
                                aria-expanded={
                                    expanded
                                }
                                className="flex w-full items-center justify-between gap-4 p-4 text-left"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <span
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${index %
                                            3 ===
                                            0
                                            ? "bg-emerald-50 text-emerald-500"
                                            : index %
                                                3 ===
                                                1
                                                ? "bg-purple-50 text-purple-500"
                                                : "bg-gray-100 text-gray-500"
                                            }`}
                                    >
                                        <FiEdit3 />
                                    </span>

                                    <div className="min-w-0">
                                        <h3 className="truncate text-[13px] font-bold uppercase text-gray-700">
                                            {name}
                                        </h3>

                                        <p className="mt-0.5 text-[10px] text-gray-500">
                                            {detail?.data?.performance?.length !== undefined
                                                ? `${detail.data.performance.length} assessments`
                                                : "Assessment count unavailable"}
                                            {subject?.is_coding
                                                ? ""
                                                : ` · ${normalizeNumber(
                                                    subject?.level_2_count,
                                                    0
                                                )} sub-areas`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-4">
                                    <ComparisonLegend
                                        platformLabel={
                                            comparisonScope === "global"
                                                ? "Global Avg"
                                                : "Institute Avg"
                                        }
                                    />

                                    <FiChevronDown
                                        className={`text-gray-400 transition-transform duration-300 ${expanded
                                            ? "rotate-180"
                                            : ""
                                            }`}
                                    />
                                </div>
                            </button>

                            <div
                                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${expanded
                                    ? "grid-rows-[1fr] opacity-100"
                                    : "grid-rows-[0fr] opacity-0"
                                    }`}
                            >
                                <div className="min-h-0 overflow-hidden">
                                    {expanded ? (
                                        <SubjectExpandedContent
                                            subject={
                                                subject
                                            }
                                            response={
                                                detail.data
                                            }
                                            loading={
                                                detail.loading
                                            }
                                            error={
                                                detail.error
                                            }
                                            comparisonScope={
                                                comparisonScope
                                            }
                                            writeupState={
                                                writeups[name] ||
                                                null
                                            }
                                        />
                                    ) : null}
                                </div>
                            </div>
                        </article>
                    )
                }
            )}
        </div>
    )
}

const AssessmentTimelineSkeleton =
    () => (
        <div className="space-y-3">
            {[1, 2, 3].map(
                (item) => (
                    <Shimmer
                        key={item}
                        className="h-[128px] w-full rounded-xl"
                    />
                )
            )}
        </div>
    )

const AssessmentExamPerformanceSkeleton =
    () => (
        <div className="border-t border-gray-100 bg-gray-50/60 p-4">
            <div className="rounded-xl border border-gray-100 bg-white p-4">
                <Shimmer className="mb-4 h-4 w-[220px]" />
                <Shimmer className="h-[270px] w-full rounded-xl" />
            </div>
        </div>
    )

const splitSubjectLabelIntoLines = (
    value,
    maxCharactersPerLine = 15
) => {
    const text =
        String(
            value || "Subject"
        ).trim() || "Subject"

    const words =
        text
            .split(/\s+/)
            .filter(Boolean)

    const expandedWords = []

    for (
        const word of words
    ) {
        if (
            word.length <=
            maxCharactersPerLine
        ) {
            expandedWords.push(
                word
            )

            continue
        }

        for (
            let index = 0;
            index <
            word.length;
            index +=
            maxCharactersPerLine
        ) {
            expandedWords.push(
                word.slice(
                    index,
                    index +
                    maxCharactersPerLine
                )
            )
        }
    }

    const lines = []
    let currentLine = ""

    for (
        const word of
        expandedWords
    ) {
        const candidate =
            currentLine
                ? `${currentLine} ${word}`
                : word

        if (
            candidate.length <=
            maxCharactersPerLine
        ) {
            currentLine =
                candidate

            continue
        }

        if (
            currentLine
        ) {
            lines.push(
                currentLine
            )
        }

        currentLine = word
    }

    if (currentLine) {
        lines.push(
            currentLine
        )
    }

    return lines.length
        ? lines
        : [text]
}

const CombinedSubAreaXAxisTick = ({
    x,
    y,
    payload,
}) => {
    const item = payload?.payload || {}

    const testLines = splitSubjectLabelIntoLines(
        item?.testLabel || item?.testName || "Test",
        13
    )

    const subjectLines = splitSubjectLabelIntoLines(
        item?.subjectLabel || item?.subject || "Sub-area",
        13
    )

    return (
        <g transform={`translate(${x},${y})`}>
            <text
                x={0}
                y={0}
                textAnchor="middle"
                fill="#6b7280"
                fontSize={8}
                fontWeight={600}
            >
                {testLines.map((line, index) => (
                    <tspan
                        key={`test-${line}-${index}`}
                        x={0}
                        dy={index === 0 ? 0 : 9}
                    >
                        {line}
                    </tspan>
                ))}
            </text>

            <text
                x={0}
                y={testLines.length * 9 + 5}
                textAnchor="middle"
                fill="#374151"
                fontSize={9}
                fontWeight={500}
            >
                {subjectLines.map((line, index) => (
                    <tspan
                        key={`subject-${line}-${index}`}
                        x={0}
                        dy={index === 0 ? 0 : 11}
                    >
                        {line}
                    </tspan>
                ))}
            </text>
        </g>
    )
}

const AssessmentGroupedXAxisTick = ({
    x,
    y,
    payload,
}) => {
    const lines =
        splitSubjectLabelIntoLines(
            payload?.value,
            15
        )

    return (
        <g
            transform={`translate(${x},${y})`}
        >
            <text
                x={0}
                y={0}
                dy={22}
                textAnchor="middle"
                fill="#4b5563"
                fontSize={10}
                fontWeight={500}
            >
                {lines.map(
                    (
                        line,
                        index
                    ) => (
                        <tspan
                            key={`${line}-${index}`}
                            x={0}
                            dy={
                                index ===
                                    0
                                    ? 0
                                    : 12
                            }
                        >
                            {line}
                        </tspan>
                    )
                )}
            </text>
        </g>
    )
}

const AssessmentGroupedTooltip = ({
    active,
    payload,
    platformLabel = "Platform Average",
}) => {
    if (
        !active ||
        !Array.isArray(
            payload
        ) ||
        !payload.length
    ) {
        return null
    }

    const item =
        payload[0]?.payload || {}

    return (
        <div className="min-w-[210px] rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-lg">
            <div className="mb-2 break-words text-[12px] font-semibold leading-5 text-gray-800">
                {item.subject ||
                    "Subject"}
            </div>

            <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-5">
                    <span className="text-gray-500">
                        My Performance
                    </span>

                    <span className="font-semibold text-blue-600">
                        {formatPercentage(
                            item.student
                        )}
                        %
                    </span>
                </div>

                <div className="flex items-center justify-between gap-5">
                    <span className="text-gray-500">
                        {platformLabel}
                    </span>

                    <span className="font-semibold text-orange-500">
                        {formatPercentage(
                            item.platform
                        )}
                        %
                    </span>
                </div>

                <div className="border-t border-gray-100 pt-1.5">
                    <div className="flex items-center justify-between gap-5">
                        <span className="text-gray-500">
                            Difference
                        </span>

                        <span
                            className={`font-semibold ${item.difference >
                                0
                                ? "text-emerald-600"
                                : item.difference <
                                    0
                                    ? "text-red-500"
                                    : "text-gray-600"
                                }`}
                        >
                            {item.difference >
                                0
                                ? "+"
                                : ""}
                            {formatPercentage(
                                item.difference
                            )}
                            %
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}
const AssessmentGroupedLegend = ({
    platformLabel = "Platform Average",
}) => (
    <div className="flex flex-wrap items-center justify-center gap-5 pb-1 text-[10px] text-gray-500">
        <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-blue-600" />

            <span>
                My Performance
            </span>
        </div>

        <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-orange-500" />

            <span>
                {platformLabel}
            </span>
        </div>
    </div>
)
const AssessmentExamPerformancePanel = ({
    response,
    loading,
    error,
    comparisonScope = "institute",
}) => {
    const platformLabel =
        comparisonScope === "global"
            ? "Global Average"
            : "Institute Average"
    const payload =
        useMemo(
            () =>
                normalizeResponse(
                    response
                ),
            [response]
        )

    const comparison =
        useMemo(() => {
            const rows =
                Array.isArray(
                    payload?.comparison
                )
                    ? payload.comparison
                    : Array.isArray(
                        payload?.data
                            ?.comparison
                    )
                        ? payload.data
                            .comparison
                        : []

            return rows.filter(
                (item) =>
                    item &&
                    String(
                        item?.subject ||
                        item?.level1_name ||
                        item?.section_name ||
                        ""
                    ).trim()
            )
        }, [payload])

    const chartData =
        useMemo(
            () =>
                comparison.map(
                    (item) => {
                        const subject =
                            String(
                                item?.subject ||
                                item?.level1_name ||
                                item?.section_name ||
                                "Subject"
                            ).trim() ||
                            "Subject"

                        const student =
                            parsePercentage(
                                item?.student_percentage
                            )

                        const platform =
                            parsePercentage(
                                item?.platform_percentage
                            )

                        const difference =
                            Number.isFinite(
                                Number(
                                    item?.difference
                                )
                            )
                                ? roundToTwoDecimals(
                                    Number(
                                        item.difference
                                    )
                                )
                                : roundToTwoDecimals(
                                    student -
                                    platform
                                )

                        return {
                            subject,
                            student,
                            platform,
                            difference,
                        }
                    }
                ),
            [comparison]
        )

    const maximumLabelLines =
        useMemo(() => {
            if (
                !chartData.length
            ) {
                return 1
            }

            return Math.max(
                ...chartData.map(
                    (item) =>
                        splitSubjectLabelIntoLines(
                            item.subject,
                            15
                        ).length
                )
            )
        }, [chartData])

    if (loading) {
        return (
            <AssessmentExamPerformanceSkeleton />
        )
    }

    if (error) {
        return (
            <div className="border-t border-gray-100 bg-gray-50/60 p-4">
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-5 text-center text-sm text-red-600">
                    {error}
                </div>
            </div>
        )
    }

    if (
        !comparison.length
    ) {
        return (
            <div className="border-t border-gray-100 bg-gray-50/60 p-4">
                <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-7 text-center">
                    <div className="text-sm font-medium text-gray-600">
                        Subject performance data is not available yet.
                    </div>

                    {payload?.message ? (
                        <div className="mt-1 text-[11px] text-gray-400">
                            {
                                payload.message
                            }
                        </div>
                    ) : null}
                </div>
            </div>
        )
    }

    const chartMinimumWidth =
        Math.max(
            580,
            chartData.length *
            120
        )

    const xAxisHeight =
        Math.max(
            58,
            38 +
            maximumLabelLines *
            12
        )

    return (
        <div className="border-t border-gray-100 bg-gray-50/60 p-4">
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                            <FiBarChart2 className="text-[12px]" />
                        </span>

                        <h4 className="text-[12px] font-bold uppercase tracking-wide text-gray-700">
                            Subject Performance
                        </h4>
                    </div>

                    <p className="mt-1 text-[10px] leading-4 text-gray-400">
                        {comparisonScope === "global"
                            ? "Student performance compared with the same-year global average for each subject."
                            : "Student performance compared with the same-year institute average for each subject."}
                    </p>
                </div>

                <ComparisonLegend
                    platformLabel={
                        comparisonScope === "global"
                            ? "Global Avg"
                            : "Institute Avg"
                    }
                />
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-3">
                <div className="mb-1 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-[11px] font-semibold text-gray-700">
                        {comparisonScope === "global"
                            ? "My Performance Vs Global Average"
                            : "My Performance Vs Institute Average"}
                    </div>

                    <div className="text-[10px] text-gray-400">
                        {
                            chartData.length
                        }{" "}
                        {chartData.length ===
                            1
                            ? "subject"
                            : "subjects"}
                    </div>
                </div>

                <div className="w-full overflow-x-auto pb-1">
                    <div
                        className="h-[305px]"
                        style={{
                            minWidth:
                                `${chartMinimumWidth}px`,
                        }}
                    >
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <BarChart
                                data={
                                    chartData
                                }
                                barCategoryGap="34%"
                                barGap={4}
                                margin={{
                                    top: 8,
                                    right: 12,
                                    left: -12,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="4 5"
                                    vertical={
                                        false
                                    }
                                    stroke="#e5e7eb"
                                />

                                <XAxis
                                    dataKey="subject"
                                    interval={0}
                                    height={
                                        xAxisHeight
                                    }
                                    tickMargin={
                                        10
                                    }
                                    tick={
                                        <AssessmentGroupedXAxisTick />
                                    }
                                    tickLine={
                                        false
                                    }
                                    axisLine={{
                                        stroke: "#d1d5db",
                                    }}
                                />

                                <YAxis
                                    domain={[
                                        0,
                                        100,
                                    ]}
                                    ticks={[
                                        0,
                                        20,
                                        40,
                                        60,
                                        80,
                                        100,
                                    ]}
                                    tickFormatter={(
                                        value
                                    ) =>
                                        `${value}%`
                                    }
                                    tick={{
                                        fill: "#9ca3af",
                                        fontSize: 9,
                                    }}
                                    tickLine={
                                        false
                                    }
                                    axisLine={
                                        false
                                    }
                                    width={42}
                                />

                                <Tooltip
                                    content={
                                        <AssessmentGroupedTooltip
                                            platformLabel={
                                                platformLabel
                                            }
                                        />
                                    }
                                    cursor={{
                                        fill: "#f9fafb",
                                    }}
                                />


                                <Bar
                                    dataKey="student"
                                    name="My Performance"
                                    fill="#2563eb"
                                    radius={[
                                        4,
                                        4,
                                        0,
                                        0,
                                    ]}
                                    maxBarSize={
                                        30
                                    }
                                    animationDuration={
                                        550
                                    }
                                />

                                <Bar
                                    dataKey="platform"
                                    name={
                                        platformLabel
                                    }
                                    fill="#f97316"
                                    radius={[
                                        4,
                                        4,
                                        0,
                                        0,
                                    ]}
                                    maxBarSize={
                                        30
                                    }
                                    animationDuration={
                                        550
                                    }
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    )
}

const AssessmentHistoryTimeline = ({
    data,
    loading,
    error,
    instituteName,
    comparisonScope = "institute",
}) => {
    const [
        openAssessmentKey,
        setOpenAssessmentKey,
    ] = useState(null)

    const [
        assessmentPerformance,
        setAssessmentPerformance,
    ] = useState({})

    useEffect(() => {
        setOpenAssessmentKey(null)
        setAssessmentPerformance({})
    }, [
        comparisonScope,
    ])

    const assessments =
        useMemo(() => {
            const payload =
                normalizeResponse(
                    data
                )

            return Array.isArray(
                payload?.timeline
            )
                ? payload.timeline
                : Array.isArray(
                    payload?.data
                )
                    ? payload.data
                    : Array.isArray(
                        payload
                    )
                        ? payload
                        : []
        }, [data])

    const getAssessmentKey = (
        assessment,
        index
    ) =>
        `${assessment?.test_id ||
        assessment?.exam_id ||
        "test"
        }-${assessment?.schedule_id ||
        index
        }`

    const toggleAssessment =
        async (
            assessment,
            index
        ) => {
            const assessmentKey =
                getAssessmentKey(
                    assessment,
                    index
                )

            if (
                openAssessmentKey ===
                assessmentKey
            ) {
                setOpenAssessmentKey(
                    null
                )

                return
            }

            setOpenAssessmentKey(
                assessmentKey
            )

            const existing =
                assessmentPerformance[
                assessmentKey
                ]

            if (
                existing?.loading ||
                existing?.data ||
                existing?.error
            ) {
                return
            }

            const isCompleted =
                assessment?.is_completed ===
                true ||
                Number(
                    assessment?.participation_status
                ) === 2 ||
                String(
                    assessment?.status ||
                    ""
                ).toLowerCase() ===
                "completed"

            if (!isCompleted) {
                setAssessmentPerformance(
                    (previous) => ({
                        ...previous,

                        [assessmentKey]:
                        {
                            loading:
                                false,

                            data:
                                null,

                            error:
                                "Subject performance is available only for completed assessments.",
                        },
                    })
                )

                return
            }

            const examId =
                Number(
                    assessment?.exam_id ??
                    assessment?.test_id
                )

            if (
                !Number.isInteger(
                    examId
                ) ||
                examId <= 0
            ) {
                setAssessmentPerformance(
                    (previous) => ({
                        ...previous,

                        [assessmentKey]:
                        {
                            loading:
                                false,

                            data:
                                null,

                            error:
                                "A valid exam ID was not found for this assessment.",
                        },
                    })
                )

                return
            }

            setAssessmentPerformance(
                (previous) => ({
                    ...previous,

                    [assessmentKey]:
                    {
                        loading:
                            true,

                        data:
                            null,

                        error:
                            null,
                    },
                })
            )

            try {
                const response =
                    comparisonScope === "global"
                        ? await fetchStudentGlobalExamSubjectPerformance(
                            examId
                        )
                        : await fetchStudentExamSubjectPerformance(
                            examId
                        )

                const payload =
                    normalizeResponse(
                        response
                    )

                if (
                    payload?.success ===
                    false
                ) {
                    throw new Error(
                        payload?.message ||
                        "Assessment performance could not be loaded."
                    )
                }

                const timelineScheduleId =
                    Number(
                        assessment?.schedule_id
                    )

                const returnedScheduleId =
                    Number(
                        payload?.schedule_id
                    )

                if (
                    Number.isInteger(
                        timelineScheduleId
                    ) &&
                    timelineScheduleId >
                    0 &&
                    Number.isInteger(
                        returnedScheduleId
                    ) &&
                    returnedScheduleId >
                    0 &&
                    timelineScheduleId !==
                    returnedScheduleId
                ) {
                    throw new Error(
                        "Performance data for this exact assessment schedule is not available."
                    )
                }

                setAssessmentPerformance(
                    (previous) => ({
                        ...previous,

                        [assessmentKey]:
                        {
                            loading:
                                false,

                            data:
                                payload ||
                                {},

                            error:
                                null,
                        },
                    })
                )
            } catch (
            requestError
            ) {
                console.error(
                    "Failed to load assessment performance:",
                    requestError
                )

                setAssessmentPerformance(
                    (previous) => ({
                        ...previous,

                        [assessmentKey]:
                        {
                            loading:
                                false,

                            data:
                                null,

                            error:
                                requestError?.message ||
                                "Assessment performance could not be loaded.",
                        },
                    })
                )
            }
        }

    if (loading) {
        return (
            <AssessmentTimelineSkeleton />
        )
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {error}
            </div>
        )
    }

    if (!assessments.length) {
        return (
            <div className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
                No assessment participation is available yet.
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {assessments.map(
                (
                    assessment,
                    index
                ) => {
                    const color =
                        ASSESSMENT_COLORS[
                        index %
                        ASSESSMENT_COLORS.length
                        ]

                    const isCompleted =
                        assessment?.is_completed ===
                        true ||
                        Number(
                            assessment?.participation_status
                        ) === 2 ||
                        String(
                            assessment?.status ||
                            ""
                        ).toLowerCase() ===
                        "completed"

                    const subjects =
                        Array.isArray(
                            assessment?.subjects
                        )
                            ? assessment.subjects
                            : []

                    const assessmentKey =
                        getAssessmentKey(
                            assessment,
                            index
                        )

                    const expanded =
                        openAssessmentKey ===
                        assessmentKey

                    const performanceState =
                        assessmentPerformance[
                        assessmentKey
                        ] || {
                            loading:
                                false,

                            data:
                                null,

                            error:
                                null,
                        }

                    return (
                        <article
                            key={
                                assessmentKey
                            }
                            className="relative overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
                            style={{
                                borderLeft:
                                    `8px solid ${color.accent}`,
                            }}
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    toggleAssessment(
                                        assessment,
                                        index
                                    )
                                }
                                aria-expanded={
                                    expanded
                                }
                                className="relative block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-400"
                            >
                                <div
                                    className="pointer-events-none absolute inset-y-0 right-0 w-7"
                                    style={{
                                        backgroundColor:
                                            color.tint,
                                    }}
                                />

                                <div className="relative px-4 py-3 pr-10">
                                    <div className="flex flex-col gap-3 border-b border-gray-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex min-w-0 items-baseline gap-2">
                                            <h3
                                                className="truncate text-[13px] font-bold text-gray-800"
                                                title={
                                                    assessment?.exam_name ||
                                                    assessment?.test_name ||
                                                    "Assessment"
                                                }
                                            >
                                                {assessment?.exam_name ||
                                                    assessment?.test_name ||
                                                    "Assessment"}
                                            </h3>

                                            <span className="shrink-0 text-[11px] text-gray-400">
                                                {comparisonScope === "global"
                                                    ? "Global benchmark"
                                                    : instituteName ||
                                                    "Institute"}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500">
                                            <span
                                                className={`rounded-full px-2.5 py-1 font-semibold ${isCompleted
                                                    ? "bg-emerald-100 text-emerald-600"
                                                    : "bg-amber-100 text-amber-700"
                                                    }`}
                                            >
                                                {isCompleted
                                                    ? "Completed"
                                                    : "Terminated"}
                                            </span>

                                            <span>
                                                {formatAssessmentDateTime(
                                                    assessment?.started_at
                                                )}
                                            </span>

                                            <FiClock className="text-gray-400" />

                                            <span>
                                                {formatAssessmentDateTime(
                                                    assessment?.ended_at
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    <div
                                        className={`mt-3 grid gap-x-8 gap-y-3 ${subjects.length >
                                            3
                                            ? "sm:grid-cols-2 lg:grid-cols-4"
                                            : "sm:grid-cols-2 lg:grid-cols-3"
                                            }`}
                                    >
                                        {subjects.length ? (
                                            subjects.map(
                                                (
                                                    subject,
                                                    subjectIndex
                                                ) => (
                                                    <div
                                                        key={`${subject?.subject_name ||
                                                            subject?.subject ||
                                                            "subject"
                                                            }-${subjectIndex}`}
                                                        className="min-w-0"
                                                    >
                                                        <div
                                                            className="truncate text-[11px] font-medium text-gray-500"
                                                            title={
                                                                subject?.subject_name ||
                                                                subject?.subject ||
                                                                "Subject"
                                                            }
                                                        >
                                                            {subject?.subject_name ||
                                                                subject?.subject ||
                                                                "Subject"}
                                                        </div>

                                                        {subject?.student_percentage !== null &&
                                                            subject?.student_percentage !== undefined &&
                                                            subject?.student_percentage !== "" ? (
                                                            <div className="mt-1.5">
                                                                <div className="flex items-end gap-1">
                                                                    <span className="text-[18px] font-bold leading-none text-blue-600">
                                                                        {formatPercentage(
                                                                            clampPercentage(
                                                                                subject?.student_percentage
                                                                            )
                                                                        )}
                                                                        %
                                                                    </span>

                                                                    <span className="pb-[1px] text-[9px] font-medium text-gray-400">
                                                                        score
                                                                    </span>
                                                                </div>

                                                                <div className="mt-2 h-1.5 w-full max-w-[150px] overflow-hidden rounded-full bg-gray-100">
                                                                    <div
                                                                        className="h-full rounded-full bg-blue-500 transition-[width] duration-500"
                                                                        style={{
                                                                            width: `${clampPercentage(
                                                                                subject?.student_percentage
                                                                            )}%`,
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="mt-1.5 text-[11px] font-semibold text-gray-400">
                                                                Score not available
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            )
                                        ) : (
                                            <div className="text-[11px] text-gray-400">
                                                No subject performance available.
                                            </div>
                                        )}
                                    </div>

                                    <FiChevronRight
                                        className={`absolute right-0 top-1/2 -translate-y-1/2 text-sm transition-transform duration-300 ease-out ${expanded
                                            ? "rotate-90"
                                            : "rotate-0"
                                            }`}
                                        style={{
                                            color:
                                                color.accent,
                                        }}
                                    />
                                </div>
                            </button>

                            <div
                                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${expanded
                                    ? "grid-rows-[1fr] opacity-100"
                                    : "grid-rows-[0fr] opacity-0"
                                    }`}
                            >
                                <div className="min-h-0 overflow-hidden">
                                    <AssessmentExamPerformancePanel
                                        response={
                                            performanceState.data
                                        }
                                        loading={
                                            performanceState.loading
                                        }
                                        error={
                                            performanceState.error
                                        }
                                        comparisonScope={
                                            comparisonScope
                                        }
                                    />
                                </div>
                            </div>
                        </article>
                    )
                }
            )}
        </div>
    )
}


const DashboardScopeSwitch = ({
    value,
    onChange,
    instituteName,
    disabled = false,
}) => {
    const options = [
        {
            value: "institute",
            label: "My Institute",
            caption:
                instituteName ||
                "Selected institute",
            icon: FiHome,
        },
        {
            value: "global",
            label: "Global",
            caption:
                "All institutes",
            icon: FiGlobe,
        },
    ]

    return (
        <div
            className="inline-flex w-full rounded-2xl border border-gray-200 bg-gray-100/80 p-1 shadow-inner sm:w-auto"
            role="radiogroup"
            aria-label="Statistics comparison scope"
        >
            {options.map(
                (option) => {
                    const active =
                        value ===
                        option.value

                    const Icon =
                        option.icon

                    return (
                        <button
                            key={
                                option.value
                            }
                            type="button"
                            role="radio"
                            aria-checked={
                                active
                            }
                            disabled={
                                disabled
                            }
                            onClick={() =>
                                onChange(
                                    option.value
                                )
                            }
                            className={`group flex min-w-0 flex-1 items-center gap-2 rounded-xl px-3 py-2 text-left transition-all duration-200 sm:min-w-[150px] sm:flex-none ${active
                                ? "bg-white text-gray-900 shadow-sm ring-1 ring-black/[0.04]"
                                : "text-gray-500 hover:bg-white/60 hover:text-gray-700"
                                } ${disabled
                                    ? "cursor-not-allowed opacity-60"
                                    : ""
                                }`}
                        >
                            <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${active
                                    ? "bg-indigo-50 text-indigo-600"
                                    : "bg-gray-200/70 text-gray-500 group-hover:bg-gray-100"
                                    }`}
                            >
                                <Icon className="text-[15px]" />
                            </span>

                            <span className="min-w-0">
                                <span className="block text-[12px] font-bold leading-4">
                                    {
                                        option.label
                                    }
                                </span>

                                <span className="block max-w-[105px] truncate text-[9px] leading-3 text-gray-400">
                                    {
                                        option.caption
                                    }
                                </span>
                            </span>
                        </button>
                    )
                }
            )}
        </div>
    )
}

const StudentDashboardV2 = () => {
    const [
        selectedInstituteId,
        setSelectedInstituteId,
    ] = useState(null)

    const [
        comparisonScope,
        setComparisonScope,
    ] = useState("institute")

    const [
        studentData,
        setStudentData,
    ] = useState(null)

    const [
        studentPriOutOfTen,
        setStudentPriOutOfTen,
    ] = useState(null)
    const [studentPriLoading, setStudentPriLoading] = useState(true)
    const [studentPriError, setStudentPriError] = useState(null)
    const [institutePlatformError, setInstitutePlatformError] = useState(null)

    const [
        institutePlatformData,
        setInstitutePlatformData,
    ] = useState(null)

    const [
        platformData,
        setPlatformData,
    ] = useState(null)

    const [
        comparisonData,
        setComparisonData,
    ] = useState(null)

    const [
        timelineData,
        setTimelineData,
    ] = useState(null)

    const [
        assessmentHistoryData,
        setAssessmentHistoryData,
    ] = useState(null)

    const [
        loading,
        setLoading,
    ] = useState(true)

    const [
        platformLoading,
        setPlatformLoading,
    ] = useState(true)

    const [
        comparisonLoading,
        setComparisonLoading,
    ] = useState(true)

    const [
        timelineLoading,
        setTimelineLoading,
    ] = useState(true)

    const [
        assessmentHistoryLoading,
        setAssessmentHistoryLoading,
    ] = useState(true)

    const [
        error,
        setError,
    ] = useState(null)

    const [
        platformError,
        setPlatformError,
    ] = useState(null)

    const [
        comparisonError,
        setComparisonError,
    ] = useState(null)

    const [
        timelineError,
        setTimelineError,
    ] = useState(null)

    const [
        assessmentHistoryError,
        setAssessmentHistoryError,
    ] = useState(null)

    useEffect(() => {
        let isMounted = true

        const loadStudentPri = async () => {
            setStudentPriLoading(true)
            setStudentPriError(null)

            try {
                const response = await fetchStudentSelfPriInTen()
                const payload =
                    response?.studentSelfPriInTen !== undefined ||
                        response?.success !== undefined
                        ? response
                        : response?.data ?? response ?? {}

                if (payload?.success === false) {
                    throw new Error(payload?.message || "Student PRI could not be loaded.")
                }

                const value = readMetric(payload?.studentSelfPriInTen)
                if (!isMounted) return

                setStudentPriOutOfTen(
                    value !== null && value >= 0 && value <= 10 ? value : null
                )
            } catch (err) {
                if (!isMounted) return
                setStudentPriOutOfTen(null)
                setStudentPriError(err?.message || "Student PRI could not be loaded.")
            } finally {
                if (isMounted) setStudentPriLoading(false)
            }
        }

        loadStudentPri()

        return () => {
            isMounted = false
        }
    }, [])

    useEffect(() => {
        let isMounted = true

        const loadBaseDashboard =
            async () => {
                try {
                    setLoading(
                        true
                    )

                    setError(null)
                    setInstitutePlatformError(null)

                    const userData =
                        safelyParseUserData()

                    const instituteId =
                        userData?.selectedInstituteId

                    if (
                        !instituteId
                    ) {
                        throw new Error(
                            "Selected institute ID was not found."
                        )
                    }

                    if (
                        !isMounted
                    ) {
                        return
                    }

                    setSelectedInstituteId(
                        instituteId
                    )

                    const [studentResult, instituteResult] = await Promise.allSettled([
                        fetchStudentPri(instituteId),
                        fetchStudentPlatformAveragePri(instituteId),
                    ])

                    if (!isMounted) return

                    if (studentResult.status === "fulfilled") {
                        const payload = normalizeResponse(studentResult.value)
                        if (payload?.success === false || !payload || typeof payload !== "object") {
                            setStudentData(null)
                            setError(payload?.message || "Student performance could not be loaded.")
                        } else {
                            setStudentData(payload)
                        }
                    } else {
                        setStudentData(null)
                        setError(studentResult.reason?.message || "Student performance could not be loaded.")
                    }

                    if (instituteResult.status === "fulfilled") {
                        const payload = normalizeResponse(instituteResult.value)
                        if (payload?.success === false || !payload || typeof payload !== "object") {
                            setInstitutePlatformData(null)
                            setInstitutePlatformError(payload?.message || "Institute statistics could not be loaded.")
                        } else {
                            setInstitutePlatformData(payload)
                            setInstitutePlatformError(null)
                        }
                    } else {
                        setInstitutePlatformData(null)
                        setInstitutePlatformError(instituteResult.reason?.message || "Institute statistics could not be loaded.")
                    }
                } catch (err) {
                    console.error(
                        "Failed to load student dashboard:",
                        err
                    )

                    if (
                        isMounted
                    ) {
                        setError(
                            err?.message ||
                            "Couldn't load your progress right now."
                        )
                    }
                } finally {
                    if (
                        isMounted
                    ) {
                        setLoading(
                            false
                        )
                    }
                }
            }

        loadBaseDashboard()

        return () => {
            isMounted = false
        }
    }, [])

    useEffect(() => {
        let isMounted = true

        if (
            !selectedInstituteId
        ) {
            return undefined
        }

        const loadScopedStatistics =
            async () => {
                setPlatformLoading(
                    true
                )

                setComparisonLoading(
                    true
                )

                setTimelineLoading(
                    true
                )

                setAssessmentHistoryLoading(
                    true
                )

                setPlatformError(
                    null
                )

                setComparisonError(
                    null
                )

                setTimelineError(
                    null
                )

                setAssessmentHistoryError(
                    null
                )

                setPlatformData(
                    null
                )

                setComparisonData(
                    null
                )

                setTimelineData(
                    null
                )

                setAssessmentHistoryData(
                    null
                )

                const isGlobal =
                    comparisonScope ===
                    "global"

                const platformPromise =
                    isGlobal
                        ? fetchStudentGlobalYearPlatformAveragePri()
                        : institutePlatformError
                            ? Promise.reject(new Error(institutePlatformError))
                            : institutePlatformData
                                ? Promise.resolve(institutePlatformData)
                                : Promise.reject(new Error("Institute statistics are unavailable."))

                const comparisonPromise =
                    isGlobal
                        ? fetchStudentGlobalSectionComparison()
                        : fetchStudentSectionComparison(
                            selectedInstituteId
                        )

                const timelinePromise =
                    isGlobal
                        ? fetchStudentGlobalPerformanceTimeLine()
                        : fetchStudentPerformanceTimeLine(
                            selectedInstituteId
                        )

                const historyPromise =
                    isGlobal
                        ? fetchStudentGlobalAssessmentTimeline()
                        : fetchStudentAssessmentTimeline(
                            selectedInstituteId
                        )

                const [
                    platformResult,
                    comparisonResult,
                    timelineResult,
                    historyResult,
                ] =
                    await Promise.allSettled([
                        platformPromise,
                        comparisonPromise,
                        timelinePromise,
                        historyPromise,
                    ])

                if (
                    !isMounted
                ) {
                    return
                }

                if (
                    platformResult.status ===
                    "fulfilled"
                ) {
                    const payload =
                        normalizeResponse(
                            platformResult.value
                        )

                    if (
                        payload?.success === false || !payload || typeof payload !== "object"
                    ) {
                        setPlatformData(
                            {}
                        )

                        setPlatformError(
                            payload?.message ||
                            "Platform statistics could not be loaded."
                        )
                    } else {
                        setPlatformData(
                            payload ||
                            {}
                        )
                    }
                } else {
                    console.error(
                        "Failed to load platform statistics:",
                        platformResult.reason
                    )

                    setPlatformData(
                        {}
                    )

                    setPlatformError(
                        platformResult.reason
                            ?.message ||
                        "Platform statistics could not be loaded."
                    )
                }

                setPlatformLoading(
                    false
                )

                if (
                    comparisonResult.status ===
                    "fulfilled"
                ) {
                    const payload =
                        normalizeResponse(
                            comparisonResult.value
                        )

                    if (
                        payload?.success ===
                        false
                    ) {
                        setComparisonData({
                            success:
                                false,

                            comparison:
                                [],
                        })

                        setComparisonError(
                            payload?.message ||
                            "Subject comparison data could not be loaded."
                        )
                    } else {
                        setComparisonData(
                            payload ||
                            {}
                        )
                    }
                } else {
                    console.error(
                        "Failed to load subject comparison:",
                        comparisonResult.reason
                    )

                    setComparisonData({
                        success:
                            false,

                        comparison:
                            [],
                    })

                    setComparisonError(
                        comparisonResult.reason
                            ?.message ||
                        "Subject comparison data could not be loaded."
                    )
                }

                setComparisonLoading(
                    false
                )

                if (
                    timelineResult.status ===
                    "fulfilled"
                ) {
                    const payload =
                        normalizeResponse(
                            timelineResult.value
                        )

                    if (
                        payload?.success ===
                        false
                    ) {
                        setTimelineData(
                            []
                        )

                        setTimelineError(
                            payload?.message ||
                            "Performance timeline could not be loaded."
                        )
                    } else {
                        const normalizedTimeline =
                            Array.isArray(
                                payload
                            )
                                ? payload
                                : Array.isArray(
                                    payload?.timeline
                                )
                                    ? payload.timeline
                                    : Array.isArray(
                                        payload?.data
                                    )
                                        ? payload.data
                                        : []

                        setTimelineData(
                            normalizedTimeline
                        )
                    }
                } else {
                    console.error(
                        "Failed to load performance timeline:",
                        timelineResult.reason
                    )

                    setTimelineData(
                        []
                    )

                    setTimelineError(
                        timelineResult.reason
                            ?.message ||
                        "Performance timeline could not be loaded."
                    )
                }

                setTimelineLoading(
                    false
                )

                if (
                    historyResult.status ===
                    "fulfilled"
                ) {
                    const payload =
                        normalizeResponse(
                            historyResult.value
                        )

                    if (
                        payload?.success ===
                        false
                    ) {
                        setAssessmentHistoryData({
                            success:
                                false,

                            timeline:
                                [],
                        })

                        setAssessmentHistoryError(
                            payload?.message ||
                            "Assessment history could not be loaded."
                        )
                    } else {
                        setAssessmentHistoryData(
                            payload ||
                            {}
                        )
                    }
                } else {
                    console.error(
                        "Failed to load assessment history:",
                        historyResult.reason
                    )

                    setAssessmentHistoryData({
                        success:
                            false,

                        timeline:
                            [],
                    })

                    setAssessmentHistoryError(
                        historyResult.reason
                            ?.message ||
                        "Assessment history could not be loaded."
                    )
                }

                setAssessmentHistoryLoading(
                    false
                )
            }

        loadScopedStatistics()

        return () => {
            isMounted = false
        }
    }, [
        selectedInstituteId,
        comparisonScope,
        institutePlatformData,
    ])

    const isGlobalScope =
        comparisonScope ===
        "global"

    const assessmentHistoryPayload =
        useMemo(
            () =>
                normalizeResponse(
                    assessmentHistoryData
                ),
            [
                assessmentHistoryData,
            ]
        )

    const globalCompletedCount = readMetric(
        assessmentHistoryPayload?.completed_assessments
    )
    const globalTotalCount = readMetric(
        assessmentHistoryPayload?.total_assessments
    )
    const instituteCompletedCount = readMetric(
        studentData?.completed_weighted_tests
    )
    const instituteTotalCount = readMetric(
        studentData?.total_weighted_tests ?? institutePlatformData?.total_weighted_tests
    )
    const completedCount = isGlobalScope ? globalCompletedCount : instituteCompletedCount
    const totalCount = isGlobalScope ? globalTotalCount : instituteTotalCount
    const practiceCount = readMetric(
        studentData?.completed_practice_tests ?? studentData?.practice_count
    )
    const gradedCount = readMetric(
        studentData?.completed_graded_tests ?? studentData?.graded_count
    )
    // Student Average is the student's institute dashboard average in both comparison modes.
    const averageScore = readMetric(studentData?.overall_percentage)
    const attemptsCount = completedCount
    const platformAverage = readMetric(platformData?.platform_overall_percentage)
    const calculatedPlatformAverageDiff =
        averageScore !== null && platformAverage !== null
            ? roundToTwoDecimals(averageScore - platformAverage)
            : null
    const platformAverageDiff =
        !isGlobalScope && readMetric(studentData?.platform_average_diff) !== null
            ? roundToTwoDecimals(studentData.platform_average_diff)
            : calculatedPlatformAverageDiff
    const isAboveAvg = platformAverageDiff !== null && platformAverageDiff >= 0
    const comparisonAverageLabel = isGlobalScope ? "Global Avg" : "Institute Avg"
    const platformComparisonCaption = platformAverageDiff === null
        ? "Comparison unavailable"
        : platformAverageDiff === 0
            ? `Same as ${comparisonAverageLabel}`
            : `${isAboveAvg ? "+" : ""}${formatPercentage(platformAverageDiff)}% ${isAboveAvg ? "Above" : "Below"} ${comparisonAverageLabel}`

    const upcomingAssessment = institutePlatformData?.upcoming_assessment ?? null
    const hasUpcomingAssessment = upcomingAssessment !== null && typeof upcomingAssessment === "object"
    const nextAssessmentDate = hasUpcomingAssessment
        ? institutePlatformData?.next_assessment_date ?? upcomingAssessment?.display_date ?? "N/A"
        : "No Upcoming Assessment"
    const nextAssessmentLabel = hasUpcomingAssessment
        ? institutePlatformData?.next_assessment_label ?? upcomingAssessment?.name ?? upcomingAssessment?.label ?? "Upcoming Assessment"
        : "No assessment is currently scheduled"
    const nextAssessmentDaysLeft = hasUpcomingAssessment
        ? institutePlatformData?.next_assessment_days_left ?? upcomingAssessment?.days_left ?? null
        : null
    const nextAssessmentCaption = hasUpcomingAssessment && nextAssessmentDaysLeft !== null
        ? `${nextAssessmentLabel} · ${getDaysCaption(nextAssessmentDaysLeft)}`
        : nextAssessmentLabel

    const subscriptionType =
        studentData
            ?.student
            ?.institute_name ??
        FALLBACKS.subscriptionType

    const department =
        studentData
            ?.student
            ?.department_name ??
        studentData
            ?.student
            ?.course_name ??
        FALLBACKS.department

    const globalSubjectNames =
        useMemo(() => {
            if (
                !isGlobalScope ||
                !Array.isArray(
                    comparisonData
                        ?.comparison
                )
            ) {
                return []
            }

            return [
                ...new Set(
                    comparisonData
                        .comparison
                        .map(
                            (item) =>
                                String(
                                    item?.subject ||
                                    item?.level1_name ||
                                    ""
                                ).trim()
                        )
                        .filter(
                            Boolean
                        )
                ),
            ]
        }, [
            isGlobalScope,
            comparisonData,
        ])

    const summaryLoading = loading

    const scopeDescription =
        isGlobalScope
            ? "Your performance is compared with students from the same passing year across all contributing institutes."
            : `Your performance is compared with students from the same passing year in ${subscriptionType}.`

    return (
        <RootLayout>
            <style>{`
                @keyframes sd-shimmer {
                    100% {
                        transform: translateX(100%);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .animate-\\[sd-shimmer_1\\.4s_infinite\\] {
                        animation: none;
                    }
                }
            `}</style>

            <div className="mx-auto max-w-[1180px] px-2 pb-10">
                <header className="mb-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h1 className="mb-1 text-[26px] font-bold tracking-tight text-gray-900">
                                My progress
                            </h1>

                            {loading ? (
                                <Shimmer className="mt-1 h-3.5 w-[220px]" />
                            ) : (
                                <p className="text-sm text-gray-500">
                                    {
                                        subscriptionType
                                    }{" "}
                                    ·{" "}
                                    {
                                        department
                                    }{" "}
                                    {
                                        studentData
                                            ?.student
                                            ?.current_academic_year
                                    }
                                </p>
                            )}
                        </div>

                        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
                            {studentPriLoading ? (
                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none"
                                >
                                    <span
                                        className="h-4 w-4 shrink-0 animate-spin rounded-full border-[2px] border-gray-200 border-t-indigo-600"
                                        aria-hidden="true"
                                    />

                                    <span className="min-w-0">
                                        <span className="block text-[12px] font-bold leading-4 text-gray-900">
                                            Student PRI
                                        </span>

                                        <span className="block text-[9px] leading-3 text-gray-400">
                                            Loading...
                                        </span>
                                    </span>
                                </div>
                            ) : studentPriError ? (
                                <div
                                    role="alert"
                                    className="flex min-w-0 flex-1 flex-col justify-center rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none"
                                >
                                    <span className="block text-[12px] font-bold leading-4 text-gray-900">
                                        Student PRI
                                    </span>

                                    <span
                                        className="block max-w-[105px] truncate text-[9px] leading-3 text-red-500"
                                        title={studentPriError}
                                    >
                                        Unable to load
                                    </span>
                                </div>
                            ) : studentPriOutOfTen === null ? (
                                <div className="flex min-w-0 flex-1 items-center rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none">
                                    <span className="min-w-0">
                                        <span className="block text-[12px] font-bold leading-4 text-gray-900">
                                            Student PRI
                                        </span>

                                        <span className="block max-w-[105px] truncate text-[9px] leading-3 text-gray-400">
                                            N/A
                                        </span>
                                    </span>
                                </div>
                            ) : (
                                <div className="flex min-w-0 flex-1 items-center rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/[0.04] sm:min-w-[150px] sm:flex-none">
                                    <span className="min-w-0">
                                        <span className="block text-[12px] font-bold leading-4 text-gray-900">
                                            Student PRI
                                        </span>

                                        <span className="block text-[18px] font-bold leading-5 text-gray-900">
                                            {studentPriOutOfTen}
                                        </span>
                                    </span>
                                </div>
                            )}

                            <DashboardScopeSwitch
                                value={
                                    comparisonScope
                                }
                                onChange={
                                    setComparisonScope
                                }
                                instituteName={
                                    subscriptionType
                                }
                                disabled={
                                    !selectedInstituteId
                                }
                            />
                        </div>
                    </div>

                    <div
                        className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 ${isGlobalScope
                            ? "border-indigo-100 bg-indigo-50/70"
                            : "border-gray-100 bg-gray-50/80"
                            }`}
                    >
                        <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${isGlobalScope
                                ? "bg-indigo-100 text-indigo-600"
                                : "bg-white text-gray-500 shadow-sm"
                                }`}
                        >
                            {isGlobalScope ? (
                                <FiGlobe className="text-[12px]" />
                            ) : (
                                <FiHome className="text-[12px]" />
                            )}
                        </span>

                        <div className="min-w-0">
                            <div
                                className={`text-[11px] font-bold ${isGlobalScope
                                    ? "text-indigo-700"
                                    : "text-gray-700"
                                    }`}
                            >
                                {isGlobalScope
                                    ? "Global statistics"
                                    : "Institute statistics"}
                            </div>

                            <p className="mt-0.5 text-[10px] leading-4 text-gray-500">
                                {
                                    scopeDescription
                                }
                            </p>
                        </div>
                    </div>
                </header>

                <section className="mb-5 rounded-2xl border border-gray-100 bg-white p-5 pb-6">
                    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Assessment Overview
                        </h2>

                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-[10px] font-semibold text-gray-500">
                            {isGlobalScope ? (
                                <FiGlobe />
                            ) : (
                                <FiHome />
                            )}

                            {isGlobalScope
                                ? "Global comparison"
                                : "Institute comparison"}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {summaryLoading ? (
                            <>
                                <StatCardSkeleton />
                                <StatCardSkeleton />
                                <StatCardSkeleton />
                                <StatCardSkeleton />
                            </>
                        ) : (
                            <>
                                {isGlobalScope ? (
                                    assessmentHistoryError ? (
                                        <ApiErrorCard title="Completed Assessments" message={assessmentHistoryError} />
                                    ) : assessmentHistoryLoading ? (
                                        <StatCardSkeleton />
                                    ) : (
                                        <StatCard
                                            tone="green"
                                            icon={<FiEdit3 />}
                                            label="Completed Assessments"
                                            value={`${formatMetric(completedCount)} of ${formatMetric(totalCount)}`}
                                            captionNode={<div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-500"><FiGlobe className="text-indigo-500" /> Across all institutes</div>}
                                        />
                                    )
                                ) : error ? (
                                    <ApiErrorCard title="Completed Assessments" message={error} />
                                ) : (
                                    <StatCard
                                        tone="green"
                                        icon={<FiEdit3 />}
                                        label="Completed Assessments"
                                        value={`${formatMetric(completedCount)} of ${formatMetric(totalCount)}`}
                                        captionNode={<GradedPracticeCaption gradedCount={formatMetric(gradedCount)} practiceCount={formatMetric(practiceCount)} />}
                                    />
                                )}

                                {error ? (
                                    <ApiErrorCard title="Student Average" message={error} />
                                ) : (
                                    <StatCard
                                        tone="blue"
                                        icon={<FiTarget />}
                                        label="Student average"
                                        value={formatMetric(averageScore, "%")}
                                        caption={`Across ${formatMetric(attemptsCount)} completed assessments`}
                                    />
                                )}

                                {platformError ? (
                                    <ApiErrorCard title={isGlobalScope ? "Global Average" : "Institute Average"} message={platformError} />
                                ) : platformLoading ? (
                                    <StatCardSkeleton />
                                ) : (
                                    <StatCard
                                        tone="gray"
                                        icon={isGlobalScope ? <FiGlobe /> : <FiCompass />}
                                        label={isGlobalScope ? "Global Average" : "Institute Average"}
                                        value={formatMetric(platformAverage, "%")}
                                        caption={platformComparisonCaption}
                                        captionClass={platformAverageDiff === null ? "font-semibold text-gray-500" : isAboveAvg ? "font-semibold text-emerald-600" : "font-semibold text-red-600"}
                                    />
                                )}

                                {institutePlatformError ? (
                                    <ApiErrorCard title="Next Assessment" message={institutePlatformError} />
                                ) : (
                                    <StatCard
                                        tone="orange"
                                        icon={<FiCalendar />}
                                        label="Next Assessment"
                                        value={nextAssessmentDate}
                                        valueClass={hasUpcomingAssessment ? "text-[26px]" : "text-[18px] leading-6"}
                                        caption={isGlobalScope && hasUpcomingAssessment ? `${nextAssessmentCaption} · ${subscriptionType}` : nextAssessmentCaption}
                                    />
                                )}
                            </>
                        )}
                    </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 pb-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                            Subject Breakdown
                        </h2>

                        <span className="text-[10px] font-medium text-gray-400">
                            {isGlobalScope
                                ? "Same-year global benchmark"
                                : "Same-year institute benchmark"}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <SectionComparisonPanel
                            loading={
                                comparisonLoading
                            }
                            data={
                                comparisonData
                            }
                            error={
                                comparisonError
                            }
                            comparisonScope={
                                comparisonScope
                            }
                        />

                        <ScoreTrendPanel
                            loading={
                                timelineLoading
                            }
                            data={
                                timelineData
                            }
                            error={
                                timelineError
                            }
                            comparisonScope={
                                comparisonScope
                            }
                        />
                    </div>
                </section>

                <section className="mt-5 rounded-2xl border border-gray-100 bg-white p-5 pb-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                            Assessment Timeline
                        </h2>

                        <span className="text-[10px] font-medium text-gray-400">
                            {isGlobalScope
                                ? "Global comparison"
                                : subscriptionType}
                        </span>
                    </div>

                    <AssessmentHistoryTimeline
                        key={`assessment-history-${comparisonScope}`}
                        data={
                            assessmentHistoryData
                        }
                        loading={
                            assessmentHistoryLoading
                        }
                        error={
                            assessmentHistoryError
                        }
                        instituteName={
                            subscriptionType
                        }
                        comparisonScope={
                            comparisonScope
                        }
                    />
                </section>

                <section className="mt-5 rounded-2xl border border-gray-100 bg-gray-50/60 p-5 pb-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                            Subject Areas
                        </h2>

                        <span className="text-[10px] font-medium text-gray-400">
                            {isGlobalScope
                                ? "Compared globally"
                                : "Compared within institute"}
                        </span>
                    </div>

                    <SubjectAreasAccordion
                        key={`subject-areas-${comparisonScope}-${selectedInstituteId || "none"}`}
                        instituteId={
                            selectedInstituteId
                        }
                        comparisonScope={
                            comparisonScope
                        }
                        globalSubjectNames={
                            globalSubjectNames
                        }
                    />
                </section>
            </div>
        </RootLayout>
    )
}

export default StudentDashboardV2