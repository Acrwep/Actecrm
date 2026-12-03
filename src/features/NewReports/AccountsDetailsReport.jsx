import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useTransition,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import {
  Button,
  Col,
  Divider,
  Row,
  Tooltip,
  Skeleton,
  Dropdown,
  Table,
  Input,
  Tag,
} from "antd";
import { RedoOutlined } from "@ant-design/icons";
import {
  FiArrowLeft,
  FiDownload,
  FiSearch,
  FiCalendar,
  FiTrendingUp,
  FiClock,
  FiUsers,
  FiFileText,
  FiBarChart2,
  FiChevronRight,
  FiChevronDown,
  FiTable,
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import { HiOutlineBuildingOffice2, HiOutlineSparkles } from "react-icons/hi2";
import { TbTargetArrow } from "react-icons/tb";
import CommonMuiCustomDatePicker from "../Common/CommonMuiCustomDatePicker";
import CommonDoubleMonthPicker from "../Common/CommonDoubleMonthPicker";
import CommonSelectField from "../Common/CommonSelectField";
import CommonMultiSelectField from "../Common/CommonMultiSelectField";
import CommonTable from "../Common/CommonTable";
import { CommonMessage } from "../Common/CommonMessage";
import {
  customizeStartDateAndEndDate,
  getCurrentandPreviousweekDate,
  getLast3Months,
} from "../Common/Validation";
import {
  getAccountsDetailsReports,
  getBranches,
  getUsersByTheirRole,
} from "../ApiService/action";
import moment from "moment";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./styles.css";

const formatINR = (val) => {
  const num = Math.round(Number(val) || 0);
  return `₹${num.toLocaleString("en-IN")}`;
};

const formatCount = (val) => {
  const num = Math.round(Number(val) || 0);
  return num.toLocaleString("en-IN");
};

const MATRIX_METRICS = [
  { key: "sale_volume", label: "Sale Volume", color: "#4f46e5" },
  { key: "collection", label: "Collection", color: "#059669" },
  { key: "pending_payment", label: "Pending Payment", color: "#dc2626" },
  { key: "new_payment", label: "New Payment", color: "#0284c7" },
  { key: "re_payment", label: "Re-Payment", color: "#ea580c" },
  { key: "total_collection", label: "Total Collection", color: "#7c3aed" },
];

const EMPTY_MATRIX_CELL = <span style={{ color: "#cbd5e1" }}>–</span>;

const matchesRegion = (reg, activeRegionId) => {
  if (!activeRegionId) return true;
  const regId = String(reg?.region_id ?? reg?.id ?? "").trim();
  const regName = String(reg?.region ?? reg?.region_name ?? "")
    .toLowerCase()
    .trim();
  const target = String(activeRegionId).toLowerCase().trim();
  if (regId && regId === String(activeRegionId).trim()) return true;
  if (regName && regName === target) return true;
  if (target === "3" || target === "hub")
    return regId === "3" || regName === "hub";
  if (target === "1" || target === "chennai")
    return regId === "1" || regName === "chennai";
  if (target === "2" || target === "bangalore")
    return regId === "2" || regName === "bangalore";
  return false;
};

const matchesBranch = (br, activeBranchId) => {
  if (!activeBranchId) return true;
  const brId = String(br?.branch_id ?? br?.id ?? "").trim();
  const brName = String(br?.branch_name ?? br?.name ?? "")
    .toLowerCase()
    .trim();
  const target = String(activeBranchId).toLowerCase().trim();
  return brId === String(activeBranchId).trim() || brName === target;
};

const extractMetricDayData = (
  day,
  key,
  newKey,
  activeRegionId,
  activeBranchId,
  activeUserIds,
) => {
  const metricObj = day?.[newKey];
  const rawRegions = Array.isArray(metricObj?.user_customer_counts)
    ? metricObj.user_customer_counts
    : [];

  const hasUserFilter =
    Array.isArray(activeUserIds) && activeUserIds.length > 0;
  const hasRegionFilter = Boolean(activeRegionId);
  const hasBranchFilter = Boolean(activeBranchId);

  let sumRegions = 0;
  let sumCustomers = 0;
  const filteredRegions = [];

  rawRegions.forEach((reg) => {
    if (!matchesRegion(reg, activeRegionId)) return;

    let regSum = 0;
    let regCust = 0;
    const filteredBranches = [];

    (reg.branches || []).forEach((br) => {
      if (!matchesBranch(br, activeBranchId)) return;

      let brUserSum = 0;
      const filteredUsers = [];
      (br.users || []).forEach((u) => {
        const uId = String(u.user_id || u.view_user_id || "");
        if (
          hasUserFilter &&
          !activeUserIds.includes(u.user_id) &&
          !activeUserIds.includes(uId)
        ) {
          return;
        }
        const amt = Math.round(Number(u.amount || 0));
        brUserSum += amt;
        filteredUsers.push({
          ...u,
          amountNum: amt,
        });
      });

      const brRawTotal = Math.round(Number(br.total || 0));
      const brTotal = hasUserFilter
        ? brUserSum
        : brRawTotal > 0
          ? brRawTotal
          : brUserSum;
      const brCust = Number(br.customer_count || 0);

      regSum += brTotal;
      regCust += brCust;

      filteredBranches.push({
        ...br,
        computedTotal: brTotal,
        computedCust: brCust,
        users: filteredUsers,
      });
    });

    const regRawTotal = Math.round(Number(reg.total || 0));
    const regTotal =
      hasBranchFilter || hasUserFilter
        ? regSum
        : regRawTotal > 0
          ? regRawTotal
          : regSum;
    const regTotalCust =
      hasBranchFilter || hasUserFilter
        ? regCust
        : Number(reg.total_customer_count || 0) || regCust;

    sumRegions += regTotal;
    sumCustomers += regTotalCust;

    filteredRegions.push({
      ...reg,
      computedTotal: regTotal,
      computedCust: regTotalCust,
      branches: filteredBranches,
    });
  });

  const topRawTotal = Math.round(
    Number(
      metricObj?.total !== undefined && Number(metricObj?.total) > 0
        ? metricObj.total
        : day?.[key] || 0,
    ),
  );

  const total =
    hasRegionFilter || hasBranchFilter || hasUserFilter
      ? sumRegions
      : sumRegions > 0
        ? sumRegions
        : topRawTotal;

  return {
    total,
    customerCount: sumCustomers,
    regions: filteredRegions,
  };
};

function AccountsDetailsSkeleton() {
  return (
    <div style={{ marginTop: 14 }}>
      <Row gutter={[16, 16]}>
        {[1, 2, 3, 4].map((i) => (
          <Col xs={24} sm={12} md={12} lg={6} key={i}>
            <div className="presales_stat_card">
              <div className="presales_card_top">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <Skeleton.Input
                    active
                    size="small"
                    style={{ width: 95, height: 14 }}
                  />
                  <Skeleton.Input
                    active
                    style={{ width: 130, height: 26, marginTop: 4 }}
                  />
                </div>
                <Skeleton.Avatar
                  active
                  size={38}
                  shape="square"
                  style={{ borderRadius: 10 }}
                />
              </div>
              <div className="presales_card_bottom">
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 110, height: 16 }}
                />
              </div>
            </div>
          </Col>
        ))}
      </Row>
      <div
        className="accounts_details_ledger_card"
        style={{ padding: 20, marginTop: 18 }}
      >
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    </div>
  );
}

// Normalizes either a date-wise entry ({ date }) or a month-wise entry ({ month, year, start_date, end_date }).
const getReportPeriodMeta = (day, idx) => {
  if (day?.month) {
    const rawMonth = String(day.month).trim();
    const rawYear = day.year ? String(day.year).trim() : "";
    const monthMoment = moment(
      `${rawMonth} ${rawYear}`.trim(),
      ["MMMM YYYY", "MMM YYYY", "MMMM", "MMM"],
      true,
    );
    const displayDate = rawYear ? `${rawMonth} ${rawYear}` : rawMonth;
    const shortDate = monthMoment.isValid()
      ? monthMoment.format("MMM YYYY")
      : `${rawMonth.slice(0, 3)}${rawYear ? ` ${rawYear}` : ""}`;
    const cycleLabel =
      day.start_date && day.end_date
        ? `${moment(day.start_date).format("DD MMM")} - ${moment(day.end_date).format("DD MMM")}`
        : "";
    const sortKey =
      day.start_date ||
      day.end_date ||
      (monthMoment.isValid() ? monthMoment.format("YYYY-MM-DD") : displayDate);

    return {
      key: `${rawYear}-${rawMonth}-${day.start_date || idx}`,
      sortKey,
      displayDate,
      shortDate,
      weekday: cycleLabel,
      excelDate: displayDate,
      excelCol: shortDate,
    };
  }

  const dayMoment = day?.date ? moment(day.date) : null;
  const displayDate = dayMoment ? dayMoment.format("DD MMM YYYY") : "-";
  return {
    key: day?.date || `day-${idx}`,
    sortKey: day?.date,
    displayDate,
    shortDate: dayMoment ? dayMoment.format("DD MMM YY") : "-",
    weekday: dayMoment ? dayMoment.format("ddd") : "",
    excelDate: day?.date,
    excelCol: day?.date ? moment(day.date).format("DD-MMM-YY") : displayDate,
  };
};

const getEntityDailyColumns = (
  includeCustomers = false,
  isMonthWise = false,
) => [
  {
    title: isMonthWise ? "Month" : "Date",
    dataIndex: "displayDate",
    key: "date",
    width: isMonthWise ? 210 : 155,
    sorter: (a, b) => String(a.date || "").localeCompare(String(b.date || "")),
    render: (text, r) => (
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontWeight: 700, color: "#0f172a" }}>{text}</span>
        <span
          style={{
            fontSize: "10px",
            fontWeight: 600,
            color: "#64748b",
            background: "#f1f5f9",
            padding: "1px 5px",
            borderRadius: 4,
          }}
        >
          {r.weekday}
        </span>
      </div>
    ),
  },
  {
    title: "Sale Volume",
    dataIndex: "sale_volume",
    key: "sale_volume",
    align: "right",
    sorter: (a, b) => a.sale_volume - b.sale_volume,
    render: (v) => (
      <span style={{ fontWeight: 700, color: "#4f46e5" }}>{formatINR(v)}</span>
    ),
  },
  ...(includeCustomers
    ? [
        {
          title: "Customers",
          dataIndex: "customer_count",
          key: "customer_count",
          align: "center",
          sorter: (a, b) => a.customer_count - b.customer_count,
          render: (v) => (
            <span style={{ fontWeight: 600, color: "#334155" }}>
              {formatCount(v)}
            </span>
          ),
        },
      ]
    : []),
  {
    title: "Collection",
    dataIndex: "collection",
    key: "collection",
    align: "right",
    sorter: (a, b) => a.collection - b.collection,
    render: (v) => (
      <span style={{ fontWeight: 600, color: "#059669" }}>{formatINR(v)}</span>
    ),
  },
  {
    title: "Pending Payment",
    dataIndex: "pending_payment",
    key: "pending_payment",
    align: "right",
    sorter: (a, b) => a.pending_payment - b.pending_payment,
    render: (v) => (
      <span style={{ fontWeight: 700, color: v > 0 ? "#dc2626" : "#94a3b8" }}>
        {formatINR(v)}
      </span>
    ),
  },
  {
    title: "New Payment",
    dataIndex: "new_payment",
    key: "new_payment",
    align: "right",
    sorter: (a, b) => a.new_payment - b.new_payment,
    render: (v) => (
      <span style={{ fontWeight: 600, color: "#0284c7" }}>{formatINR(v)}</span>
    ),
  },
  {
    title: "Re-Payment",
    dataIndex: "re_payment",
    key: "re_payment",
    align: "right",
    sorter: (a, b) => a.re_payment - b.re_payment,
    render: (v) => (
      <span style={{ fontWeight: 600, color: "#ea580c" }}>{formatINR(v)}</span>
    ),
  },
  {
    title: "Total Collection",
    dataIndex: "total_collection",
    key: "total_collection",
    fixed: "right",
    align: "right",
    sorter: (a, b) => a.total_collection - b.total_collection,
    render: (v) => (
      <span style={{ fontWeight: 700, color: "#7c3aed" }}>{formatINR(v)}</span>
    ),
  },
];

function BranchExpandedPanel({ branch, isMonthWise = false }) {
  const [innerTab, setInnerTab] = useState("daily");

  const dailyData = useMemo(() => {
    const list = branch?.dailyHistory || [];
    return list;
  }, [branch?.dailyHistory]);

  const usersData = branch?.users || [];

  return (
    <div
      style={{
        padding: "12px 14px",
        background: "#ffffff",
        borderRadius: 10,
        border: "1px solid #e2e8f0",
        position: "relative",
        zIndex: 1,
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            gap: 4,
            background: "#eef2f6",
            padding: 3,
            borderRadius: 7,
          }}
        >
          <button
            type="button"
            className={`accounts_details_subtab_btn ${innerTab === "daily" ? "active" : ""}`}
            style={{ padding: "4px 12px", fontSize: "11.5px" }}
            onClick={() => setInnerTab("daily")}
          >
            <FiCalendar size={12} />
            <span>
              {isMonthWise ? "Month-Wise Data" : "Date-Wise Data"} (
              {dailyData.length})
            </span>
          </button>
          <button
            type="button"
            className={`accounts_details_subtab_btn ${innerTab === "users" ? "active" : ""}`}
            style={{ padding: "4px 12px", fontSize: "11.5px" }}
            onClick={() => setInnerTab("users")}
          >
            <FiUsers size={12} />
            <span>Users ({usersData.length})</span>
          </button>
        </div>

        <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#64748b" }}>
          {branch?.name} ({branch?.region_name})
        </span>
      </div>

      {innerTab === "daily" ? (
        <CommonTable
          className="accounts_details_table accounts_nested_table"
          rowKey="key"
          size="small"
          checkBox="false"
          sticky={false}
          tableLayout="auto"
          dataSource={dailyData}
          columns={getEntityDailyColumns(true, isMonthWise)}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            size: "small",
          }}
        />
      ) : (
        <CommonTable
          className="accounts_details_table accounts_nested_table"
          rowKey="key"
          size="small"
          checkBox="false"
          sticky={false}
          tableLayout="auto"
          dataSource={usersData}
          width={600}
          pagination={{ pageSize: 10, size: "small" }}
          columns={[
            {
              title: "User",
              key: "u",
              render: (_, u) => (
                <span style={{ fontWeight: 600 }}>
                  <span style={{ color: "#4f46e5", fontFamily: "monospace" }}>
                    {u.view_user_id}
                  </span>{" "}
                  - {u.user_name}
                </span>
              ),
            },
            {
              title: "Sale Volume",
              dataIndex: "sale_volume",
              align: "right",
              render: (v) => formatINR(v),
            },
            {
              title: "Total Collection",
              dataIndex: "total_collection",
              align: "right",
              render: (v) => formatINR(v),
            },
            {
              title: "Collection",
              dataIndex: "collection",
              align: "right",
              render: (v) => formatINR(v),
            },
            {
              title: "Pending",
              dataIndex: "pending_payment",
              align: "right",
              render: (v) => formatINR(v),
            },
            {
              title: "New Pay",
              dataIndex: "new_payment",
              align: "right",
              render: (v) => formatINR(v),
            },
            {
              title: "Re-Pay",
              dataIndex: "re_payment",
              align: "right",
              render: (v) => formatINR(v),
            },
          ]}
        />
      )}
    </div>
  );
}

function CounsellorExpandedPanel({ counsellor, isMonthWise = false }) {
  const dailyData = useMemo(() => {
    const list = counsellor?.dailyHistory || [];
    return list;
  }, [counsellor?.dailyHistory]);

  return (
    <div
      style={{
        padding: "12px 14px",
        background: "#ffffff",
        borderRadius: 10,
        border: "1px solid #e2e8f0",
        position: "relative",
        zIndex: 1,
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 10,
        }}
      >
        <div style={{ fontSize: "12px", fontWeight: 600, color: "#1e293b" }}>
          {isMonthWise ? "Month-Wise Activity" : "Date-Wise Activity"} —{" "}
          <span style={{ color: "#4f46e5", fontFamily: "monospace" }}>
            {counsellor?.view_user_id}
          </span>{" "}
          {counsellor?.user_name} ({counsellor?.branch_name})
        </div>

        <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#64748b" }}>
          {dailyData.length} {isMonthWise ? "Months" : "Days"}
        </span>
      </div>

      <CommonTable
        className="accounts_details_table accounts_nested_table"
        rowKey="key"
        size="small"
        checkBox="false"
        sticky={false}
        tableLayout="auto"
        dataSource={dailyData}
        columns={getEntityDailyColumns(false, isMonthWise)}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50"],
          size: "small",
        }}
      />
    </div>
  );
}

const MatrixHoverTooltip = forwardRef(function MatrixHoverTooltip(_, ref) {
  const [tip, setTip] = useState(null);

  useImperativeHandle(
    ref,
    () => ({
      show(payload, anchorEl) {
        if (!anchorEl || !payload) return;
        const rect = anchorEl.getBoundingClientRect();
        const cardWidth = 264;
        const estimatedHeight = payload.entityType === "branch" ? 236 : 216;
        const placeBelow = rect.top < estimatedHeight + 18;
        const centerX = rect.left + rect.width / 2;
        const left = Math.max(
          12,
          Math.min(window.innerWidth - cardWidth - 12, centerX - cardWidth / 2),
        );
        const arrowLeft = Math.max(
          16,
          Math.min(cardWidth - 16, centerX - left),
        );
        const top = placeBelow ? rect.bottom + 10 : rect.top - 10;

        setTip({
          ...payload,
          left,
          top,
          arrowLeft,
          placeBelow,
          cardWidth,
        });
      },
      hide() {
        setTip(null);
      },
    }),
    [],
  );

  useEffect(() => {
    if (!tip) return undefined;
    const handleScroll = () => setTip(null);
    window.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true,
    });
    return () =>
      window.removeEventListener("scroll", handleScroll, { capture: true });
  }, [Boolean(tip)]);

  if (!tip || typeof document === "undefined") return null;

  const { cell, displayDate, weekday, entityType, entityName, entityBadge } =
    tip;

  const metricRows = [
    {
      label: "Sale Volume",
      value: formatINR(cell?.sale_volume),
      dot: "#4f46e5",
      color: "#4338ca",
    },
    {
      label: "Collection",
      value: formatINR(cell?.collection),
      dot: "#10b981",
      color: "#059669",
    },
    {
      label: "Pending",
      value: formatINR(cell?.pending_payment),
      dot: "#ef4444",
      color: (cell?.pending_payment || 0) > 0 ? "#dc2626" : "#94a3b8",
    },
  ];

  return createPortal(
    <div
      style={{
        position: "fixed",
        left: tip.left,
        top: tip.top,
        width: tip.cardWidth,
        transform: tip.placeBelow ? "translateY(0)" : "translateY(-100%)",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      <div
        className="accounts_matrix_tooltip"
        style={{
          position: "relative",
          background: "#ffffff",
          borderRadius: 12,
          border: "1px solid #e2e8f0",
          boxShadow:
            "0 14px 34px rgba(15, 23, 42, 0.14), 0 4px 10px rgba(15, 23, 42, 0.06)",
          overflow: "hidden",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)",
            borderBottom: "1px solid #e2e8f0",
            padding: "9px 12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                minWidth: 0,
              }}
            >
              {entityBadge && (
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: "10px",
                    fontWeight: 700,
                    color: "#4338ca",
                    background: "#ffffff",
                    border: "1px solid #c7d2fe",
                    padding: "1px 5px",
                    borderRadius: 4,
                    flexShrink: 0,
                  }}
                >
                  {entityBadge}
                </span>
              )}
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#0f172a",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {entityName}
              </span>
            </div>

            {entityType === "branch" && (
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#4f46e5",
                  background: "#ffffff",
                  border: "1px solid #c7d2fe",
                  padding: "1px 6px",
                  borderRadius: 999,
                  flexShrink: 0,
                }}
              >
                {formatCount(cell?.customer_count)} Cust
              </span>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 4,
            }}
          >
            <span
              style={{ fontSize: "11px", fontWeight: 600, color: "#475569" }}
            >
              {displayDate}
            </span>
            {weekday && (
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#64748b",
                  background: "rgba(255,255,255,0.85)",
                  padding: "1px 6px",
                  borderRadius: 4,
                  border: "1px solid #e2e8f0",
                }}
              >
                {weekday}
              </span>
            )}
          </div>
        </div>

        {/* Metrics */}
        <div
          style={{
            padding: "8px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 5,
          }}
        >
          {metricRows.map((row) => (
            <div
              key={row.label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "11.5px",
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  color: "#475569",
                  fontWeight: 500,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: row.dot,
                    flexShrink: 0,
                  }}
                />
                {row.label}
              </span>
              <span style={{ fontWeight: 700, color: row.color }}>
                {row.value}
              </span>
            </div>
          ))}

          {/* New Pay vs Re-Pay split */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 8,
              background: "#f8fafc",
              border: "1px solid #f1f5f9",
              borderRadius: 8,
              padding: "6px 8px",
              marginTop: 2,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 600,
                  color: "#64748b",
                  lineHeight: 1.2,
                }}
              >
                New Payment
              </div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  color: "#0284c7",
                  marginTop: 1,
                }}
              >
                {formatINR(cell?.new_payment)}
              </div>
            </div>
            <div style={{ borderLeft: "1px solid #e2e8f0", paddingLeft: 8 }}>
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 600,
                  color: "#64748b",
                  lineHeight: 1.2,
                }}
              >
                Re-Payment
              </div>
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  color: "#ea580c",
                  marginTop: 1,
                }}
              >
                {formatINR(cell?.re_payment)}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            background: "#f5f3ff",
            borderTop: "1px solid #ede9fe",
            padding: "7px 12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: "11px", fontWeight: 700, color: "#5b21b6" }}>
            Total Collection
          </span>
          <span
            style={{ fontSize: "12.5px", fontWeight: 800, color: "#7c3aed" }}
          >
            {formatINR(cell?.total_collection)}
          </span>
        </div>
      </div>

      {/* Pointer arrow */}
      <div
        style={{
          position: "absolute",
          left: tip.arrowLeft - 6,
          ...(tip.placeBelow
            ? {
                top: -5,
                borderTop: "1px solid #e2e8f0",
                borderLeft: "1px solid #e2e8f0",
                background: "#f8fafc",
              }
            : {
                bottom: -5,
                borderRight: "1px solid #ede9fe",
                borderBottom: "1px solid #ede9fe",
                background: "#f5f3ff",
              }),
          width: 10,
          height: 10,
          transform: "rotate(45deg)",
        }}
      />
    </div>,
    document.body,
  );
});

export default function AccountsDetailsReport({
  onBack,
  onSwitchTab,
  summaryStartAndEndDate,
  roleIds,
  initialConvenienceFees = "Yes",
  initialRegionId = null,
  initialBranchId = null,
  initialSelectedUsers = [],
}) {
  const downlineUsers = useSelector((state) => state.downlineusers) || [];
  const regionOptions = useSelector((state) => state.globalregionslist) || [];

  const getRoleBasedRegionConfig = () => {
    try {
      const getLoginUserDetails = localStorage.getItem("loginUserDetails");
      const convertAsJson = getLoginUserDetails
        ? JSON.parse(getLoginUserDetails)
        : null;
      const userId = convertAsJson?.user_id
        ? String(convertAsJson.user_id).toUpperCase()
        : "";
      if (userId.startsWith("HUB")) return { regionId: 3, disabled: true };
      if (userId.startsWith("CHN")) return { regionId: 1, disabled: true };
      if (userId.startsWith("BNG")) return { regionId: 2, disabled: true };
    } catch (e) {
      console.error("Error reading loginUserDetails:", e);
    }
    return { regionId: null, disabled: false };
  };

  const roleRegionConfig = getRoleBasedRegionConfig();

  const [selectedDates, setSelectedDates] = useState([]);
  const [convenienceFeesType, setConvenienceFeesType] = useState(
    initialConvenienceFees || "Yes",
  );
  const [dateType, setDateType] = useState("date");
  const [selectedMonths, setSelectedMonths] = useState(() => getLast3Months());
  const isMonthWise = dateType === "month";
  const [selectedRegionId, setSelectedRegionId] = useState(
    roleRegionConfig.disabled ? roleRegionConfig.regionId : initialRegionId,
  );
  const [isRegionDisabled] = useState(roleRegionConfig.disabled);
  const [selectedBranchId, setSelectedBranchId] = useState(initialBranchId);
  const [filterBranchOptions, setFilterBranchOptions] = useState([]);
  const [accountsUsers, setAccountsUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(
    Array.isArray(initialSelectedUsers) ? initialSelectedUsers : [],
  );

  const selectedUserIdRef = useRef(selectedUserId);
  const prevSelectedUserIdRef = useRef(JSON.stringify(selectedUserId));
  const pdfTemplateRef = useRef(null);
  const matrixTooltipRef = useRef(null);

  const [isViewPending, startViewTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSubTab, setActiveSubTab] = useState("daily"); // "daily" | "branches" | "counsellors"
  const [uiSubTab, setUiSubTab] = useState("daily");
  const [branchViewMode, setBranchViewMode] = useState("grouped"); // "grouped" | "datewise"
  const [uiBranchViewMode, setUiBranchViewMode] = useState("grouped");
  const [counsellorViewMode, setCounsellorViewMode] = useState("grouped"); // "grouped" | "datewise"
  const [uiCounsellorViewMode, setUiCounsellorViewMode] = useState("grouped");
  const [matrixMetric, setMatrixMetric] = useState("sale_volume");
  const [uiMatrixMetric, setUiMatrixMetric] = useState("sale_volume");

  const handleSubTabChange = useCallback(
    (nextTab) => {
      if (nextTab === uiSubTab && nextTab === activeSubTab) return;
      matrixTooltipRef.current?.hide();
      setUiSubTab(nextTab);
      startViewTransition(() => {
        setActiveSubTab(nextTab);
      });
    },
    [uiSubTab, activeSubTab],
  );

  const handleViewModeChange = useCallback(
    (targetTab, nextMode) => {
      matrixTooltipRef.current?.hide();
      if (targetTab === "branches") {
        if (nextMode === uiBranchViewMode && nextMode === branchViewMode)
          return;
        setUiBranchViewMode(nextMode);
        startViewTransition(() => {
          setBranchViewMode(nextMode);
        });
      } else {
        if (
          nextMode === uiCounsellorViewMode &&
          nextMode === counsellorViewMode
        ) {
          return;
        }
        setUiCounsellorViewMode(nextMode);
        startViewTransition(() => {
          setCounsellorViewMode(nextMode);
        });
      }
    },
    [
      uiBranchViewMode,
      branchViewMode,
      uiCounsellorViewMode,
      counsellorViewMode,
    ],
  );

  const handleMatrixMetricChange = useCallback(
    (nextMetric) => {
      if (nextMetric === uiMatrixMetric && nextMetric === matrixMetric) return;
      matrixTooltipRef.current?.hide();
      setUiMatrixMetric(nextMetric);
      startViewTransition(() => {
        setMatrixMetric(nextMetric);
      });
    },
    [uiMatrixMetric, matrixMetric],
  );

  const [dailyPagination, setDailyPagination] = useState({
    page: 1,
    limit: 15,
  });
  const [branchPagination, setBranchPagination] = useState({
    page: 1,
    limit: 15,
  });
  const [counsellorPagination, setCounsellorPagination] = useState({
    page: 1,
    limit: 20,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [rawDateWiseReports, setRawDateWiseReports] = useState([]);

  useEffect(() => {
    setDailyPagination((p) => (p.page === 1 ? p : { ...p, page: 1 }));
    setBranchPagination((p) => (p.page === 1 ? p : { ...p, page: 1 }));
    setCounsellorPagination((p) => (p.page === 1 ? p : { ...p, page: 1 }));
  }, [searchQuery, rawDateWiseReports]);

  useEffect(() => {
    selectedUserIdRef.current = selectedUserId;
  }, [selectedUserId]);

  const getBranchesData = async (regionId) => {
    if (!regionId) {
      setFilterBranchOptions([]);
      return;
    }
    try {
      const response = await getBranches({ region_id: regionId });
      const branch_data = response?.data?.result || [];
      if (branch_data.length >= 1) {
        if (regionId == 1 || regionId == 2) {
          const reordered = [
            ...branch_data.filter((item) => item.name !== "Online"),
            ...branch_data.filter((item) => item.name === "Online"),
          ];
          setFilterBranchOptions(reordered);
        } else {
          setFilterBranchOptions(branch_data);
        }
      } else {
        setFilterBranchOptions([]);
      }
    } catch (error) {
      console.error("branches error", error);
      setFilterBranchOptions([]);
    }
  };

  const fetchUsersDropdown = async (regionId, branchId) => {
    const activeRoles = roleIds ? [roleIds.sale_role_id].filter(Boolean) : [];
    const payload = {
      ...(activeRoles.length > 0 && { roles: activeRoles }),
      ...(regionId && { region_id: regionId }),
      ...(branchId && { branch_id: branchId }),
      page: 1,
      limit: 1000,
    };
    try {
      const response = await getUsersByTheirRole(payload);
      const sale_users = response?.data?.data || [];
      const sale_downlines = downlineUsers.filter((downline) =>
        sale_users.some((user) => user.user_id === downline.user_id),
      );
      setAccountsUsers(sale_downlines);
    } catch (err) {
      console.error("get accounts users error", err);
      setAccountsUsers([]);
    }
  };

  const fetchDetailsData = async (overrides = {}) => {
    const startDate =
      overrides.startDate !== undefined
        ? overrides.startDate
        : selectedDates?.[0];
    const endDate =
      overrides.endDate !== undefined ? overrides.endDate : selectedDates?.[1];
    const conv =
      overrides.convenienceFeesType !== undefined
        ? overrides.convenienceFeesType
        : convenienceFeesType;
    const regionId =
      overrides.regionId !== undefined ? overrides.regionId : selectedRegionId;
    const branchId =
      overrides.branchId !== undefined ? overrides.branchId : selectedBranchId;
    const users =
      overrides.user_ids !== undefined
        ? overrides.user_ids
        : selectedUserIdRef.current || [];
    const activeDateType =
      overrides.dateType !== undefined ? overrides.dateType : dateType;

    setIsLoading(true);
    const payload = {
      start_date: startDate
        ? moment(startDate).format("YYYY-MM-DD")
        : undefined,
      end_date: endDate ? moment(endDate).format("YYYY-MM-DD") : undefined,
      ...(activeDateType === "month" && { date_type: "month" }),
      ...(regionId && { region_id: regionId }),
      ...(branchId && { branch_id: branchId }),
      user_ids: Array.isArray(users) && users.length >= 1 ? users : [],
      convenience_fees_type: conv,
    };

    try {
      const response = await getAccountsDetailsReports(payload);
      const list =
        activeDateType === "month"
          ? response?.data?.data?.month_wise_reports ||
            response?.data?.month_wise_reports ||
            response?.data?.data?.date_wise_reports ||
            response?.data?.date_wise_reports ||
            []
          : response?.data?.data?.date_wise_reports ||
            response?.data?.date_wise_reports ||
            [];
      setRawDateWiseReports(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error("getAccountsDetailsReports error:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.details ||
        "Failed to fetch accounts details report";
      CommonMessage("error", errorMessage);
      setRawDateWiseReports([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Initial mount setup
  useEffect(() => {
    const initDates =
      summaryStartAndEndDate && summaryStartAndEndDate.length === 2
        ? summaryStartAndEndDate
        : getCurrentandPreviousweekDate();
    setSelectedDates(initDates);

    const initReg = roleRegionConfig.disabled
      ? roleRegionConfig.regionId
      : initialRegionId;
    if (initReg) {
      getBranchesData(initReg);
    }
    fetchUsersDropdown(initReg, initialBranchId);
    fetchDetailsData({
      startDate: initDates[0],
      endDate: initDates[1],
      convenienceFeesType: initialConvenienceFees || "Yes",
      regionId: initReg,
      branchId: initialBranchId || null,
      user_ids: initialSelectedUsers || [],
    });
  }, []);

  useEffect(() => {
    if (roleIds) {
      fetchUsersDropdown(selectedRegionId, selectedBranchId);
    }
  }, [roleIds]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    const defaultDates = getCurrentandPreviousweekDate();
    setDateType("date");
    setSelectedMonths(getLast3Months());
    setSelectedDates(defaultDates);
    const roleConfig = getRoleBasedRegionConfig();
    setSelectedRegionId(roleConfig.regionId);
    setSelectedBranchId(null);
    setConvenienceFeesType("Yes");
    setSearchQuery("");
    setDailyPagination((prev) => ({ ...prev, page: 1 }));
    prevSelectedUserIdRef.current = "[]";
    selectedUserIdRef.current = [];
    setSelectedUserId([]);

    if (roleConfig.regionId) {
      getBranchesData(roleConfig.regionId);
    } else {
      setFilterBranchOptions([]);
    }
    fetchUsersDropdown(roleConfig.regionId, null);
    fetchDetailsData({
      dateType: "date",
      startDate: defaultDates[0],
      endDate: defaultDates[1],
      convenienceFeesType: "Yes",
      regionId: roleConfig.regionId,
      branchId: null,
      user_ids: [],
    });
  };

  const handleDateTypeChange = (nextType) => {
    if (nextType === dateType) return;
    matrixTooltipRef.current?.hide();
    setDateType(nextType);
    setDailyPagination((prev) => ({ ...prev, page: 1 }));

    if (nextType === "month") {
      const defaultMonths = getLast3Months();
      const customDates = customizeStartDateAndEndDate(defaultMonths);
      setSelectedMonths(defaultMonths);
      setSelectedDates(customDates);
      fetchDetailsData({
        dateType: "month",
        startDate: customDates[0],
        endDate: customDates[1],
      });
    } else {
      const defaultDates = getCurrentandPreviousweekDate();
      setSelectedDates(defaultDates);
      fetchDetailsData({
        dateType: "date",
        startDate: defaultDates[0],
        endDate: defaultDates[1],
      });
    }
  };

  const handleSelectUser = (e) => {
    const val = e.target.value;
    selectedUserIdRef.current = val;
    setSelectedUserId(val);
    if (
      Array.isArray(val) &&
      val.length === 0 &&
      prevSelectedUserIdRef.current !== "[]"
    ) {
      prevSelectedUserIdRef.current = "[]";
      fetchDetailsData({ user_ids: [] });
    }
  };

  const handleSelectUserBlur = () => {
    const val = selectedUserIdRef.current;
    if (JSON.stringify(val) !== prevSelectedUserIdRef.current) {
      prevSelectedUserIdRef.current = JSON.stringify(val);
      fetchDetailsData({ user_ids: val.length >= 1 ? val : [] });
    }
  };

  const handleConvenienceFeesChange = (newType) => {
    if (newType === convenienceFeesType) return;
    setConvenienceFeesType(newType);
    fetchDetailsData({ convenienceFeesType: newType });
  };

  // ---------------------------------------------------------------------------
  // Parse API date_wise_reports with Region/Branch/User awareness
  // ---------------------------------------------------------------------------
  const parsedData = useMemo(() => {
    const METRIC_KEYS = [
      { key: "sale_volume", newKey: "sale_volume_new" },
      { key: "collection", newKey: "collection_new" },
      { key: "pending_payment", newKey: "pending_payment_new" },
      { key: "new_payment", newKey: "new_payment_new" },
      { key: "re_payment", newKey: "re_payment_new" },
      { key: "total_collection", newKey: "total_collection_new" },
    ];

    const dailySummary = [];
    const usersMap = {};
    const branchesMap = {};

    let grandSaleVolume = 0;
    let grandCourseFees = 0;
    let grandGstAmount = 0;
    let grandCollection = 0;
    let grandPendingPayment = 0;
    let grandNewPayment = 0;
    let grandRePayment = 0;
    let grandTotalCollection = 0;
    let grandVerified = 0;
    let grandNeedToVerify = 0;
    let grandRejected = 0;
    let grandAdmissionTotal = 0;
    let grandCustomerCount = 0;

    (rawDateWiseReports || []).forEach((day, dayIdx) => {
      const svData = extractMetricDayData(
        day,
        "sale_volume",
        "sale_volume_new",
        selectedRegionId,
        selectedBranchId,
        selectedUserId,
      );
      const collData = extractMetricDayData(
        day,
        "collection",
        "collection_new",
        selectedRegionId,
        selectedBranchId,
        selectedUserId,
      );
      const pendingData = extractMetricDayData(
        day,
        "pending_payment",
        "pending_payment_new",
        selectedRegionId,
        selectedBranchId,
        selectedUserId,
      );
      const newPayData = extractMetricDayData(
        day,
        "new_payment",
        "new_payment_new",
        selectedRegionId,
        selectedBranchId,
        selectedUserId,
      );
      const rePayData = extractMetricDayData(
        day,
        "re_payment",
        "re_payment_new",
        selectedRegionId,
        selectedBranchId,
        selectedUserId,
      );
      const totCollData = extractMetricDayData(
        day,
        "total_collection",
        "total_collection_new",
        selectedRegionId,
        selectedBranchId,
        selectedUserId,
      );

      const courseFees = Math.round(Number(day.course_fees || 0));
      const gstAmount = Math.round(Number(day.gst_amount || 0));
      const verified = Math.round(Number(day.verified || 0));
      const needToVerify = Math.round(Number(day.need_to_verify || 0));
      const rejected = Math.round(Number(day.rejected || 0));
      const admissionTotal = Number(day.admission_total || 0);

      grandSaleVolume += svData.total;
      grandCustomerCount += svData.customerCount;
      grandCourseFees += courseFees;
      grandGstAmount += gstAmount;
      grandCollection += collData.total;
      grandPendingPayment += pendingData.total;
      grandNewPayment += newPayData.total;
      grandRePayment += rePayData.total;
      grandTotalCollection += totCollData.total;
      grandVerified += verified;
      grandNeedToVerify += needToVerify;
      grandRejected += rejected;
      grandAdmissionTotal += admissionTotal;

      // Build day drilldown per region using Sale Volume & Total Collection
      const dayRegionMap = {};
      const mergeDayRegions = (regionsList, metricProp) => {
        regionsList.forEach((reg) => {
          const rKey = String(reg.region_id || reg.region);
          if (!dayRegionMap[rKey]) {
            dayRegionMap[rKey] = {
              region_id: reg.region_id,
              region: reg.region,
              sale_volume: 0,
              total_collection: 0,
              pending_payment: 0,
              branchesMap: {},
            };
          }
          dayRegionMap[rKey][metricProp] += reg.computedTotal;

          (reg.branches || []).forEach((br) => {
            const bKey = String(br.branch_id || br.branch_name);
            if (!dayRegionMap[rKey].branchesMap[bKey]) {
              dayRegionMap[rKey].branchesMap[bKey] = {
                branch_id: br.branch_id,
                branch_name: br.branch_name,
                sale_volume: 0,
                total_collection: 0,
                pending_payment: 0,
                usersMap: {},
              };
            }
            dayRegionMap[rKey].branchesMap[bKey][metricProp] +=
              br.computedTotal;

            (br.users || []).forEach((u) => {
              const uKey = String(u.user_id || u.view_user_id || u.user_name);
              if (!dayRegionMap[rKey].branchesMap[bKey].usersMap[uKey]) {
                dayRegionMap[rKey].branchesMap[bKey].usersMap[uKey] = {
                  user_id: u.user_id,
                  view_user_id: u.view_user_id || u.user_id,
                  user_name: u.user_name,
                  sale_volume: 0,
                  total_collection: 0,
                  pending_payment: 0,
                };
              }
              dayRegionMap[rKey].branchesMap[bKey].usersMap[uKey][metricProp] +=
                u.amountNum;
            });
          });
        });
      };

      mergeDayRegions(svData.regions, "sale_volume");
      mergeDayRegions(totCollData.regions, "total_collection");
      mergeDayRegions(pendingData.regions, "pending_payment");

      const dayRegions = Object.values(dayRegionMap).map((r) => ({
        ...r,
        branches: Object.values(r.branchesMap).map((b) => ({
          ...b,
          users: Object.values(b.usersMap).filter(
            (u) =>
              u.sale_volume > 0 ||
              u.total_collection > 0 ||
              u.pending_payment > 0,
          ),
        })),
      }));

      const periodMeta = getReportPeriodMeta(day, dayIdx);
      dailySummary.push({
        key: periodMeta.key,
        date: periodMeta.sortKey,
        displayDate: periodMeta.displayDate,
        shortDate: periodMeta.shortDate,
        weekday: periodMeta.weekday,
        excelDate: periodMeta.excelDate,
        excelCol: periodMeta.excelCol,
        sale_volume: svData.total,
        customer_count: svData.customerCount,
        course_fees: courseFees,
        gst_amount: gstAmount,
        collection: collData.total,
        pending_payment: pendingData.total,
        new_payment: newPayData.total,
        re_payment: rePayData.total,
        total_collection: totCollData.total,
        verified,
        need_to_verify: needToVerify,
        rejected,
        admission_total: admissionTotal,
        regions: dayRegions,
      });

      // Accumulate Branches & Users across days/months (including per-period maps)
      const dayKeyStr = periodMeta.key;
      const dayDisplayStr = periodMeta.displayDate;
      const dayShortStr = periodMeta.shortDate;
      const dayWeekdayStr = periodMeta.weekday;
      const daySortKeyStr = periodMeta.sortKey;
      const dayExcelColStr = periodMeta.excelCol;

      METRIC_KEYS.forEach(({ key, newKey }) => {
        const res = extractMetricDayData(
          day,
          key,
          newKey,
          selectedRegionId,
          selectedBranchId,
          selectedUserId,
        );

        res.regions.forEach((reg) => {
          const regId = String(reg.region_id || reg.region);
          const regName = reg.region || `Region ${regId}`;

          (reg.branches || []).forEach((br) => {
            const brId = String(br.branch_id || br.branch_name);
            const brName = br.branch_name || `Branch ${brId}`;

            if (!branchesMap[brId]) {
              branchesMap[brId] = {
                key: brId,
                id: brId,
                name: brName,
                region_id: regId,
                region_name: regName,
                sale_volume: 0,
                collection: 0,
                pending_payment: 0,
                new_payment: 0,
                re_payment: 0,
                total_collection: 0,
                customer_count: 0,
                usersMap: {},
                dailyMap: {},
              };
            }
            branchesMap[brId][key] += br.computedTotal;
            if (key === "sale_volume") {
              branchesMap[brId].customer_count += br.computedCust;
            }

            if (!branchesMap[brId].dailyMap[dayKeyStr]) {
              branchesMap[brId].dailyMap[dayKeyStr] = {
                key: `${brId}-${dayKeyStr}`,
                date: daySortKeyStr,
                displayDate: dayDisplayStr,
                shortDate: dayShortStr,
                weekday: dayWeekdayStr,
                excelCol: dayExcelColStr,
                branch_id: brId,
                branch_name: brName,
                region_name: regName,
                sale_volume: 0,
                collection: 0,
                pending_payment: 0,
                new_payment: 0,
                re_payment: 0,
                total_collection: 0,
                customer_count: 0,
              };
            }
            branchesMap[brId].dailyMap[dayKeyStr][key] += br.computedTotal;
            if (key === "sale_volume") {
              branchesMap[brId].dailyMap[dayKeyStr].customer_count +=
                br.computedCust;
            }

            (br.users || []).forEach((u) => {
              const uId = String(u.user_id || u.view_user_id || u.user_name);
              const viewId = u.view_user_id || u.user_id || "-";
              const uName = u.user_name || "Unknown";

              if (!usersMap[uId]) {
                usersMap[uId] = {
                  key: uId,
                  id: uId,
                  view_user_id: viewId,
                  user_name: uName,
                  name: viewId !== "-" ? `${viewId} - ${uName}` : uName,
                  branch_id: brId,
                  branch_name: brName,
                  region_id: regId,
                  region_name: regName,
                  sale_volume: 0,
                  collection: 0,
                  pending_payment: 0,
                  new_payment: 0,
                  re_payment: 0,
                  total_collection: 0,
                  dailyMap: {},
                };
              }
              usersMap[uId][key] += u.amountNum;

              if (!usersMap[uId].dailyMap[dayKeyStr]) {
                usersMap[uId].dailyMap[dayKeyStr] = {
                  key: `${uId}-${dayKeyStr}`,
                  date: daySortKeyStr,
                  displayDate: dayDisplayStr,
                  shortDate: dayShortStr,
                  weekday: dayWeekdayStr,
                  excelCol: dayExcelColStr,
                  user_id: uId,
                  view_user_id: viewId,
                  user_name: uName,
                  name: viewId !== "-" ? `${viewId} - ${uName}` : uName,
                  branch_name: brName,
                  region_name: regName,
                  sale_volume: 0,
                  collection: 0,
                  pending_payment: 0,
                  new_payment: 0,
                  re_payment: 0,
                  total_collection: 0,
                };
              }
              usersMap[uId].dailyMap[dayKeyStr][key] += u.amountNum;

              if (!branchesMap[brId].usersMap[uId]) {
                branchesMap[brId].usersMap[uId] = {
                  key: `${brId}-${uId}`,
                  view_user_id: viewId,
                  user_name: uName,
                  sale_volume: 0,
                  collection: 0,
                  pending_payment: 0,
                  new_payment: 0,
                  re_payment: 0,
                  total_collection: 0,
                };
              }
              branchesMap[brId].usersMap[uId][key] += u.amountNum;
            });
          });
        });
      });
    });

    const allBranches = Object.values(branchesMap)
      .map((b) => ({
        ...b,
        users: Object.values(b.usersMap).sort(
          (a, c) =>
            (c.sale_volume || c.total_collection) -
            (a.sale_volume || a.total_collection),
        ),
        dailyHistory: Object.values(b.dailyMap).sort((a, c) =>
          String(a.date || "").localeCompare(String(c.date || "")),
        ),
      }))
      .sort(
        (a, b) =>
          (b.sale_volume || b.total_collection) -
          (a.sale_volume || a.total_collection),
      );

    const allUsers = Object.values(usersMap)
      .map((u) => ({
        ...u,
        dailyHistory: Object.values(u.dailyMap).sort((a, c) =>
          String(a.date || "").localeCompare(String(c.date || "")),
        ),
      }))
      .sort(
        (a, b) =>
          (b.sale_volume || b.total_collection) -
          (a.sale_volume || a.total_collection),
      );

    const branchDailyRows = allBranches
      .flatMap((b) => b.dailyHistory)
      .sort((a, b) => {
        const cmp = String(a.date || "").localeCompare(String(b.date || ""));
        if (cmp !== 0) return cmp;
        return (b.sale_volume || 0) - (a.sale_volume || 0);
      });

    const counsellorDailyRows = allUsers
      .flatMap((u) => u.dailyHistory)
      .sort((a, b) => {
        const cmp = String(a.date || "").localeCompare(String(b.date || ""));
        if (cmp !== 0) return cmp;
        return (b.sale_volume || 0) - (a.sale_volume || 0);
      });

    const daysCount = Math.max(1, dailySummary.length);
    const totalPaymentsSplit = grandNewPayment + grandRePayment;
    const newPayPct =
      totalPaymentsSplit > 0
        ? ((grandNewPayment / totalPaymentsSplit) * 100).toFixed(1)
        : "0.0";
    const rePayPct =
      totalPaymentsSplit > 0
        ? ((grandRePayment / totalPaymentsSplit) * 100).toFixed(1)
        : "0.0";

    const totals = {
      sale_volume: grandSaleVolume,
      course_fees: grandCourseFees,
      gst_amount: grandGstAmount,
      collection: grandCollection,
      pending_payment: grandPendingPayment,
      new_payment: grandNewPayment,
      re_payment: grandRePayment,
      total_collection: grandTotalCollection,
      verified: grandVerified,
      need_to_verify: grandNeedToVerify,
      rejected: grandRejected,
      admission_total: grandAdmissionTotal,
      customer_count: grandCustomerCount,
      avg_ticket:
        grandCustomerCount > 0
          ? Math.round(grandSaleVolume / grandCustomerCount)
          : 0,
      daily_sale_avg: Math.round(grandSaleVolume / daysCount),
      daily_settled_coll_avg: Math.round(grandCollection / daysCount),
      daily_coll_avg: Math.round(grandTotalCollection / daysCount),
      daily_pending_avg: Math.round(grandPendingPayment / daysCount),
      settled_collection_ratio:
        grandSaleVolume > 0
          ? ((grandCollection / grandSaleVolume) * 100).toFixed(1)
          : "0.0",
      collection_ratio:
        grandSaleVolume > 0
          ? ((grandTotalCollection / grandSaleVolume) * 100).toFixed(1)
          : "0.0",
      pending_ratio:
        grandSaleVolume > 0
          ? ((grandPendingPayment / grandSaleVolume) * 100).toFixed(1)
          : "0.0",
      new_pay_pct: newPayPct,
      re_pay_pct: rePayPct,
    };

    return {
      dailySummary,
      allBranches,
      allUsers,
      branchDailyRows,
      counsellorDailyRows,
      totals,
    };
  }, [rawDateWiseReports, selectedRegionId, selectedBranchId, selectedUserId]);

  // Apply search filter
  const filteredDaily = useMemo(() => {
    let list = parsedData.dailySummary || [];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (d) =>
          String(d.date || "")
            .toLowerCase()
            .includes(q) ||
          d.displayDate.toLowerCase().includes(q) ||
          d.weekday.toLowerCase().includes(q),
      );
    }
    return list;
  }, [parsedData.dailySummary, searchQuery]);

  const filteredBranches = useMemo(() => {
    let list = parsedData.allBranches || [];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.region_name.toLowerCase().includes(q),
      );
    }
    return list;
  }, [parsedData.allBranches, searchQuery]);

  const filteredCounsellors = useMemo(() => {
    let list = parsedData.allUsers || [];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.view_user_id.toLowerCase().includes(q) ||
          u.branch_name.toLowerCase().includes(q) ||
          u.region_name.toLowerCase().includes(q),
      );
    }
    return list;
  }, [parsedData.allUsers, searchQuery]);

  const matrixDatesForBranches = useMemo(() => {
    return parsedData.dailySummary || [];
  }, [parsedData.dailySummary]);

  const matrixDatesForCounsellors = useMemo(() => {
    return parsedData.dailySummary || [];
  }, [parsedData.dailySummary]);

  const branchGroupedTotals = useMemo(() => {
    return (filteredBranches || []).reduce(
      (acc, b) => {
        acc.sale_volume += b.sale_volume || 0;
        acc.customer_count += b.customer_count || 0;
        acc.total_collection += b.total_collection || 0;
        acc.collection += b.collection || 0;
        acc.pending_payment += b.pending_payment || 0;
        acc.new_payment += b.new_payment || 0;
        acc.re_payment += b.re_payment || 0;
        return acc;
      },
      {
        sale_volume: 0,
        customer_count: 0,
        total_collection: 0,
        collection: 0,
        pending_payment: 0,
        new_payment: 0,
        re_payment: 0,
      },
    );
  }, [filteredBranches]);

  const counsellorGroupedTotals = useMemo(() => {
    return (filteredCounsellors || []).reduce(
      (acc, u) => {
        acc.sale_volume += u.sale_volume || 0;
        acc.collection += u.collection || 0;
        acc.pending_payment += u.pending_payment || 0;
        acc.new_payment += u.new_payment || 0;
        acc.re_payment += u.re_payment || 0;
        acc.total_collection += u.total_collection || 0;
        return acc;
      },
      {
        sale_volume: 0,
        collection: 0,
        pending_payment: 0,
        new_payment: 0,
        re_payment: 0,
        total_collection: 0,
      },
    );
  }, [filteredCounsellors]);

  const branchMatrixTotals = useMemo(() => {
    const perDate = {};
    let grandTotal = 0;
    (matrixDatesForBranches || []).forEach((d) => {
      perDate[d.key] = 0;
    });
    (filteredBranches || []).forEach((b) => {
      grandTotal += b[matrixMetric] || 0;
      const dMap = b.dailyMap || {};
      (matrixDatesForBranches || []).forEach((d) => {
        const val = dMap[d.key]?.[matrixMetric] || 0;
        if (val) perDate[d.key] += val;
      });
    });
    return { perDate, grandTotal };
  }, [filteredBranches, matrixDatesForBranches, matrixMetric]);

  const counsellorMatrixTotals = useMemo(() => {
    const perDate = {};
    let grandTotal = 0;
    (matrixDatesForCounsellors || []).forEach((d) => {
      perDate[d.key] = 0;
    });
    (filteredCounsellors || []).forEach((u) => {
      grandTotal += u[matrixMetric] || 0;
      const dMap = u.dailyMap || {};
      (matrixDatesForCounsellors || []).forEach((d) => {
        const val = dMap[d.key]?.[matrixMetric] || 0;
        if (val) perDate[d.key] += val;
      });
    });
    return { perDate, grandTotal };
  }, [filteredCounsellors, matrixDatesForCounsellors, matrixMetric]);

  // ---------------------------------------------------------------------------
  // Exports (PDF + CSV/Excel)
  // ---------------------------------------------------------------------------
  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      const dailyRows = (parsedData.dailySummary || []).map((d, idx) => ({
        "S.No": idx + 1,
        ...(isMonthWise
          ? { Month: d.displayDate, Cycle: d.weekday }
          : { Date: d.date, Day: d.weekday }),
        "Sale Volume": d.sale_volume,
        Customers: d.customer_count,
        "Course Fees": d.course_fees,
        "GST Amount": d.gst_amount,
        Collection: d.collection,
        "Pending Payment": d.pending_payment,
        "New Payment": d.new_payment,
        "Re-Payment": d.re_payment,
        "Total Collection": d.total_collection,
        Verified: d.verified,
        "Need to Verify": d.need_to_verify,
        Rejected: d.rejected,
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(dailyRows),
        isMonthWise ? "Month-Wise Ledger" : "Date-Wise Ledger",
      );

      const branchRows = (parsedData.allBranches || []).map((b, idx) => ({
        "S.No": idx + 1,
        Branch: b.name,
        Region: b.region_name,
        "Sale Volume": b.sale_volume,
        Customers: b.customer_count,
        Collection: b.collection,
        "Pending Payment": b.pending_payment,
        "New Payment": b.new_payment,
        "Re-Payment": b.re_payment,
        "Total Collection": b.total_collection,
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(branchRows),
        "Branch Breakdown",
      );

      const userRows = (parsedData.allUsers || []).map((u, idx) => ({
        "S.No": idx + 1,
        "User ID": u.view_user_id,
        Name: u.user_name,
        Branch: u.branch_name,
        Region: u.region_name,
        "Sale Volume": u.sale_volume,
        Collection: u.collection,
        "Pending Payment": u.pending_payment,
        "New Payment": u.new_payment,
        "Re-Payment": u.re_payment,
        "Total Collection": u.total_collection,
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(userRows),
        "User Ledger",
      );

      const exportMetricLabel =
        MATRIX_METRICS.find((m) => m.key === matrixMetric)?.label ||
        "Sale Volume";

      const branchHorizontalRows = filteredBranches.map((b, idx) => {
        const rowObj = {
          "S.No": idx + 1,
          Branch: b.name,
          Region: b.region_name,
          [`Total (${exportMetricLabel})`]: b[matrixMetric] || 0,
        };
        matrixDatesForBranches.forEach((d) => {
          const colLabel =
            d.excelCol ||
            (d.date ? moment(d.date).format("DD-MMM-YY") : d.displayDate);
          rowObj[colLabel] = b.dailyMap?.[d.key]?.[matrixMetric] || 0;
        });
        return rowObj;
      });
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(branchHorizontalRows),
        isMonthWise ? "Branch Month-Wise" : "Branch Date-Wise",
      );

      const userHorizontalRows = filteredCounsellors.map((u, idx) => {
        const rowObj = {
          "S.No": idx + 1,
          "User ID": u.view_user_id,
          Name: u.user_name,
          Branch: u.branch_name,
          Region: u.region_name,
          [`Total (${exportMetricLabel})`]: u[matrixMetric] || 0,
        };
        matrixDatesForCounsellors.forEach((d) => {
          const colLabel =
            d.excelCol ||
            (d.date ? moment(d.date).format("DD-MMM-YY") : d.displayDate);
          rowObj[colLabel] = u.dailyMap?.[d.key]?.[matrixMetric] || 0;
        });
        return rowObj;
      });
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(userHorizontalRows),
        isMonthWise ? "User Month-Wise" : "User Date-Wise",
      );

      const sStr = selectedDates?.[0]
        ? moment(selectedDates[0]).format("DD-MMM-YYYY")
        : "Start";
      const eStr = selectedDates?.[1]
        ? moment(selectedDates[1]).format("DD-MMM-YYYY")
        : "End";
      XLSX.writeFile(
        wb,
        `Accounts ${isMonthWise ? "Month-Wise " : ""}Detailed Report ${sStr} to ${eStr}.xlsx`,
      );
      CommonMessage("success", "Spreadsheet downloaded successfully!");
    } catch (err) {
      console.error("Excel export error:", err);
      CommonMessage("error", "Failed to download spreadsheet");
    }
  };

  const handleExportPDF = async () => {
    if (isLoading) {
      CommonMessage("warning", "Please wait for data to finish loading");
      return;
    }
    try {
      setIsExporting(true);
      CommonMessage("info", "Generating Accounts Detailed PDF...");
      await new Promise((r) => setTimeout(r, 120));
      if (document.fonts) await document.fonts.ready;

      const rootEl = pdfTemplateRef.current;
      if (!rootEl) return;
      const pages = rootEl.querySelectorAll(".accounts_pdf_page");
      if (!pages.length) return;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "pt",
        format: "a4",
        compress: true,
      });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < pages.length; i++) {
        const pageEl = pages[i];
        const canvas = await html2canvas(pageEl, {
          scale: 1.5,
          useCORS: false,
          logging: false,
          backgroundColor: "#ffffff",
          windowWidth: 840,
          removeContainer: true,
          ignoreElements: (el) => {
            if (!el || !el.classList) return false;
            if (el.classList.contains("accounts_pdf_page") && el !== pageEl) {
              return true;
            }
            if (el.classList.contains("accounts_details_ledger_card")) {
              return true;
            }
            if (
              el.classList.contains("ant-layout-sider") ||
              el.classList.contains("ant-layout-header")
            ) {
              return true;
            }
            return false;
          },
        });
        const imgData = canvas.toDataURL("image/jpeg", 0.85);
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(imgData, "JPEG", 0, 0, pdfW, pdfH, undefined, "FAST");
      }

      const sStr = selectedDates?.[0]
        ? moment(selectedDates[0]).format("DD-MMM-YYYY")
        : "Start";
      const eStr = selectedDates?.[1]
        ? moment(selectedDates[1]).format("DD-MMM-YYYY")
        : "End";
      pdf.save(`Accounts Detailed Report ${sStr} to ${eStr}.pdf`);
      CommonMessage("success", "PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF export error:", err);
      CommonMessage("error", "Failed to generate PDF");
    } finally {
      setIsExporting(false);
    }
  };

  const downloadMenuItems = [
    {
      key: "pdf",
      label: (
        <div className="presales_export_menu_item">
          <div className="presales_export_icon_box presales_export_icon_pdf">
            <FiFileText />
          </div>
          <div className="presales_export_text_box">
            <span className="presales_export_title">Download as PDF</span>
            <span className="presales_export_desc">
              Paginated detailed ledger report
            </span>
          </div>
        </div>
      ),
      onClick: handleExportPDF,
    },
    { type: "divider" },
    {
      key: "csv",
      label: (
        <div className="presales_export_menu_item">
          <div className="presales_export_icon_box presales_export_icon_csv">
            <FiTable />
          </div>
          <div className="presales_export_text_box">
            <span className="presales_export_title">Download as Excel</span>
            <span className="presales_export_desc">
              {isMonthWise ? "Month-wise" : "Date-wise"}, Branch & User sheets
            </span>
          </div>
        </div>
      ),
      onClick: handleExportExcel,
    },
  ];

  // ---------------------------------------------------------------------------
  // Region Tag Helper
  // ---------------------------------------------------------------------------
  const renderRegionTag = (regionName) => {
    // const r = String(regionName || "").toLowerCase();
    // if (r.includes("bangalore")) {
    //   return (
    //     <Tag
    //       style={{
    //         background: "#eef2ff",
    //         color: "#4338ca",
    //         border: "1px solid #c7d2fe",
    //         fontWeight: 600,
    //         borderRadius: 6,
    //         margin: 0,
    //       }}
    //     >
    //       Bangalore
    //     </Tag>
    //   );
    // }
    // if (r.includes("chennai")) {
    //   return (
    //     <Tag
    //       style={{
    //         background: "#ecfdf5",
    //         color: "#047857",
    //         border: "1px solid #a7f3d0",
    //         fontWeight: 600,
    //         borderRadius: 6,
    //         margin: 0,
    //       }}
    //     >
    //       Chennai
    //     </Tag>
    //   );
    // }
    // if (r.includes("hub")) {
    //   return (
    //     <Tag
    //       style={{
    //         background: "#f5f3ff",
    //         color: "#6d28d9",
    //         border: "1px solid #ddd6fe",
    //         fontWeight: 600,
    //         borderRadius: 6,
    //         margin: 0,
    //       }}
    //     >
    //       Hub
    //     </Tag>
    //   );
    // }
    return <p>{regionName}</p>;
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------
  const dailyColumns = useMemo(
    () => [
      {
        title: isMonthWise ? "Month" : "Date",
        dataIndex: "displayDate",
        key: "date",
        width: isMonthWise ? 215 : 150,
        fixed: "left",
        render: (text, r) => (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontWeight: 600, color: "#0f172a" }}>{text}</span>
            <span
              style={{
                fontSize: "10.5px",
                fontWeight: 600,
                color: "#64748b",
                background: "#f1f5f9",
                padding: "1px 6px",
                borderRadius: 4,
              }}
            >
              {r.weekday}
            </span>
          </div>
        ),
      },
      {
        title: "Sale Volume",
        dataIndex: "sale_volume",
        key: "sale_volume",
        width: 120,
        align: "right",
        sorter: (a, b) => a.sale_volume - b.sale_volume,
        render: (val, r) => (
          <div>
            <div style={{ fontWeight: 600, color: "#4f46e5" }}>
              {formatINR(val)}
            </div>
            {r.customer_count > 0 && (
              <div style={{ fontSize: "10.5px", color: "#64748b" }}>
                {r.customer_count} Admissions
              </div>
            )}
          </div>
        ),
      },
      {
        title: "Collection",
        dataIndex: "collection",
        key: "collection",
        width: 120,
        align: "right",
        sorter: (a, b) => a.collection - b.collection,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#059669" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Pending Payment",
        dataIndex: "pending_payment",
        key: "pending_payment",
        width: 150,
        align: "right",
        sorter: (a, b) => a.pending_payment - b.pending_payment,
        render: (val) => (
          <span
            style={{
              fontWeight: 600,
              color: val > 0 ? "#dc2626" : "#94a3b8",
            }}
          >
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "New Payment",
        dataIndex: "new_payment",
        key: "new_payment",
        width: 130,
        align: "right",
        sorter: (a, b) => a.new_payment - b.new_payment,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#0284c7" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Re-Payment",
        dataIndex: "re_payment",
        key: "re_payment",
        width: 130,
        align: "right",
        sorter: (a, b) => a.re_payment - b.re_payment,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#ea580c" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Total Collection",
        dataIndex: "total_collection",
        key: "total_collection",
        width: 160,
        align: "right",
        sorter: (a, b) => a.total_collection - b.total_collection,
        render: (val) => (
          <span style={{ fontWeight: 700, color: "#7c3aed" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Verification",
        key: "verification",
        width: 170,
        align: "center",
        render: (_, r) => (
          <div
            style={{
              display: "inline-flex",
              gap: 4,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <Tag
              color="success"
              style={{ margin: 0, fontSize: "10.5px", fontWeight: 600 }}
            >
              ✓ {formatINR(r.verified)}
            </Tag>
            {r.need_to_verify > 0 && (
              <Tag
                color="warning"
                style={{ margin: 0, fontSize: "10.5px", fontWeight: 600 }}
              >
                ⏳ {formatINR(r.need_to_verify)}
              </Tag>
            )}
            {r.rejected > 0 && (
              <Tag
                color="error"
                style={{ margin: 0, fontSize: "10.5px", fontWeight: 600 }}
              >
                ✕ {formatINR(r.rejected)}
              </Tag>
            )}
          </div>
        ),
      },
    ],
    [isMonthWise],
  );

  const branchColumns = useMemo(
    () => [
      {
        title: "#",
        key: "idx",
        width: 52,
        align: "center",
        render: (_, __, idx) => (
          <span style={{ fontWeight: 600, color: "#64748b" }}>{idx + 1}</span>
        ),
      },
      {
        title: "Branch",
        dataIndex: "name",
        key: "name",
        width: 140,
        render: (text) => (
          <span style={{ fontWeight: 600, color: "#0f172a" }}>{text}</span>
        ),
      },
      {
        title: "Region",
        dataIndex: "region_name",
        key: "region",
        width: 100,
        render: (text) => renderRegionTag(text),
      },
      {
        title: "Sale Volume",
        dataIndex: "sale_volume",
        key: "sale_volume",
        width: 120,
        align: "right",
        sorter: (a, b) => a.sale_volume - b.sale_volume,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#4f46e5" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Customers",
        dataIndex: "customer_count",
        key: "customer_count",
        width: 120,
        align: "center",
        sorter: (a, b) => a.customer_count - b.customer_count,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#334155" }}>
            {formatCount(val)}
          </span>
        ),
      },
      {
        title: "Collection",
        dataIndex: "collection",
        key: "collection",
        width: 120,
        align: "right",
        sorter: (a, b) => a.collection - b.collection,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#059669" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Pending Payment",
        dataIndex: "pending_payment",
        key: "pending_payment",
        width: 150,
        align: "right",
        sorter: (a, b) => a.pending_payment - b.pending_payment,
        render: (val) => (
          <span
            style={{
              fontWeight: 600,
              color: val > 0 ? "#dc2626" : "#94a3b8",
            }}
          >
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "New Payment",
        dataIndex: "new_payment",
        key: "new_payment",
        width: 130,
        align: "right",
        sorter: (a, b) => a.new_payment - b.new_payment,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#0284c7" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Re-Payment",
        dataIndex: "re_payment",
        key: "re_payment",
        width: 130,
        align: "right",
        sorter: (a, b) => a.re_payment - b.re_payment,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#ea580c" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Total Collection",
        dataIndex: "total_collection",
        key: "total_collection",
        width: 160,
        align: "right",
        fixed: "right",
        sorter: (a, b) => a.total_collection - b.total_collection,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#7c3aed" }}>
            {formatINR(val)}
          </span>
        ),
      },
    ],
    [],
  );

  const counsellorColumns = useMemo(
    () => [
      {
        title: "#",
        key: "idx",
        width: 52,
        align: "center",
        render: (_, __, idx) => (
          <span style={{ fontWeight: 600, color: "#64748b" }}>{idx + 1}</span>
        ),
      },
      {
        title: "User",
        key: "counsellor",
        width: 225,
        render: (_, r) => (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontFamily: "monospace",
                fontSize: "11px",
                fontWeight: 600,
                color: "#4338ca",
                background: "#eef2ff",
                padding: "2px 7px",
                borderRadius: 5,
              }}
            >
              {r.view_user_id}
            </span>
            <span style={{ fontWeight: 600, color: "#0f172a" }}>
              {r.user_name}
            </span>
          </div>
        ),
      },
      {
        title: "Branch",
        dataIndex: "branch_name",
        key: "branch",
        width: 145,
        render: (text) => (
          <span style={{ fontWeight: 500, color: "#334155" }}>{text}</span>
        ),
      },
      {
        title: "Region",
        dataIndex: "region_name",
        key: "region",
        width: 110,
        render: (text) => renderRegionTag(text),
      },
      {
        title: "Sale Volume",
        dataIndex: "sale_volume",
        key: "sale_volume",
        width: 135,
        align: "right",
        sorter: (a, b) => a.sale_volume - b.sale_volume,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#4f46e5" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Collection",
        dataIndex: "collection",
        key: "collection",
        width: 120,
        align: "right",
        sorter: (a, b) => a.collection - b.collection,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#059669" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Pending Payment",
        dataIndex: "pending_payment",
        key: "pending_payment",
        width: 175,
        align: "right",
        sorter: (a, b) => a.pending_payment - b.pending_payment,
        render: (val) => (
          <span
            style={{
              fontWeight: 700,
              color: val > 0 ? "#dc2626" : "#94a3b8",
            }}
          >
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "New Payment",
        dataIndex: "new_payment",
        key: "new_payment",
        width: 135,
        align: "right",
        sorter: (a, b) => a.new_payment - b.new_payment,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#0284c7" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Re-Payment",
        dataIndex: "re_payment",
        key: "re_payment",
        width: 135,
        align: "right",
        sorter: (a, b) => a.re_payment - b.re_payment,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#ea580c" }}>
            {formatINR(val)}
          </span>
        ),
      },
      {
        title: "Total Collection",
        dataIndex: "total_collection",
        key: "total_collection",
        width: 168,
        align: "right",
        fixed: "right",
        sorter: (a, b) => a.total_collection - b.total_collection,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#7c3aed" }}>
            {formatINR(val)}
          </span>
        ),
      },
    ],
    [],
  );

  const activeMetricConfig = useMemo(
    () =>
      MATRIX_METRICS.find((m) => m.key === matrixMetric) || MATRIX_METRICS[0],
    [matrixMetric],
  );

  const buildHorizontalDateColumns = useCallback(
    (datesList, entityType) => {
      const leftCols =
        entityType === "branch"
          ? [
              {
                title: "#",
                key: "idx",
                width: 48,
                align: "center",
                fixed: "left",
                render: (_, __, idx) => (
                  <span style={{ fontWeight: 600, color: "#64748b" }}>
                    {idx + 1}
                  </span>
                ),
              },
              {
                title: "Branch",
                dataIndex: "name",
                key: "name",
                width: 150,
                fixed: "left",
                render: (text) => (
                  <span style={{ fontWeight: 600, color: "#0f172a" }}>
                    {text}
                  </span>
                ),
              },
              {
                title: "Region",
                dataIndex: "region_name",
                key: "region_name",
                width: 105,
                fixed: "left",
                render: (text) => renderRegionTag(text),
              },
            ]
          : [
              {
                title: "#",
                key: "idx",
                width: 48,
                align: "center",
                fixed: "left",
                render: (_, __, idx) => (
                  <span style={{ fontWeight: 600, color: "#64748b" }}>
                    {idx + 1}
                  </span>
                ),
              },
              {
                title: "User",
                key: "counsellor",
                width: 195,
                fixed: "left",
                render: (_, r) => (
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: "10.5px",
                        fontWeight: 600,
                        color: "#4338ca",
                        background: "#eef2ff",
                        padding: "1px 6px",
                        borderRadius: 4,
                        flexShrink: 0,
                      }}
                    >
                      {r.view_user_id}
                    </span>
                    <span
                      style={{
                        fontWeight: 600,
                        color: "#0f172a",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {r.user_name}
                    </span>
                  </div>
                ),
              },
              {
                title: "Branch",
                dataIndex: "branch_name",
                key: "branch",
                width: 130,
                fixed: "left",
                render: (text) => (
                  <span style={{ fontWeight: 500, color: "#334155" }}>
                    {text}
                  </span>
                ),
              },
              {
                title: "Region",
                dataIndex: "region_name",
                key: "region",
                width: 100,
                fixed: "left",
                render: (text) => renderRegionTag(text),
              },
            ];

      const dateCols = (datesList || []).map((d) => ({
        title: (
          <div style={{ textAlign: "center", lineHeight: 1.2 }}>
            <div
              style={{ fontWeight: 700, color: "#0f172a", fontSize: "11px" }}
            >
              {d.shortDate || d.displayDate}
            </div>
            <div
              style={{
                fontSize: "9.5px",
                fontWeight: 500,
                color: "#64748b",
                textTransform: "none",
              }}
            >
              {d.weekday}
            </div>
          </div>
        ),
        key: `date-${d.key}`,
        width: 112,
        align: "right",
        sorter: (a, b) =>
          (a.dailyMap?.[d.key]?.[matrixMetric] || 0) -
          (b.dailyMap?.[d.key]?.[matrixMetric] || 0),
        render: (_, record) => {
          const cell = record.dailyMap?.[d.key];
          const val = cell?.[matrixMetric] || 0;
          if (!val) {
            return EMPTY_MATRIX_CELL;
          }
          return (
            <div
              className="accounts_matrix_cell"
              onMouseEnter={(e) =>
                matrixTooltipRef.current?.show(
                  {
                    cell,
                    displayDate: d.displayDate,
                    weekday: d.weekday,
                    entityType,
                    entityName:
                      entityType === "branch" ? record.name : record.user_name,
                    entityBadge:
                      entityType === "branch" ? null : record.view_user_id,
                  },
                  e.currentTarget,
                )
              }
              onMouseLeave={() => matrixTooltipRef.current?.hide()}
            >
              <div style={{ fontWeight: 700, color: activeMetricConfig.color }}>
                {formatINR(val)}
              </div>
              {entityType === "branch" &&
                matrixMetric === "sale_volume" &&
                cell?.customer_count > 0 && (
                  <div style={{ fontSize: "10px", color: "#64748b" }}>
                    {cell.customer_count} cust
                  </div>
                )}
            </div>
          );
        },
      }));

      const totalCol = {
        title: `Total`,
        key: "row_total",
        width: 128,
        align: "right",
        fixed: "right",
        sorter: (a, b) => (a[matrixMetric] || 0) - (b[matrixMetric] || 0),
        render: (_, record) => (
          <span style={{ fontWeight: 800, color: activeMetricConfig.color }}>
            {formatINR(record[matrixMetric] || 0)}
          </span>
        ),
      };

      return [...leftCols, ...dateCols, totalCol];
    },
    [matrixMetric, activeMetricConfig],
  );

  const branchHorizontalColumns = useMemo(
    () => buildHorizontalDateColumns(matrixDatesForBranches, "branch"),
    [matrixDatesForBranches, buildHorizontalDateColumns],
  );

  const counsellorHorizontalColumns = useMemo(
    () => buildHorizontalDateColumns(matrixDatesForCounsellors, "counsellor"),
    [matrixDatesForCounsellors, buildHorizontalDateColumns],
  );

  return (
    <div className="presales_report_wrapper">
      {/* ====================================================================
          1. Header Bar (Matches AccountsReport.jsx cleanly; Back goes to NewReports.jsx)
          ==================================================================== */}
      <div className="presales_header_card" style={{ marginBottom: 14 }}>
        <div className="presales_header_left">
          {onBack && (
            <Tooltip placement="top" title="Back to Summary">
              <Button onClick={onBack} className="wcd-back-btn">
                <FiArrowLeft size={16} />
              </Button>
            </Tooltip>
          )}
          <div className="accounts_header_icon_box">
            <FaRupeeSign size={19} />
          </div>
          <div>
            <h1 className="presales_header_title">Accounts Report</h1>
            <p className="presales_header_subtitle">
              Financial performance, collections, pending payments, and payment
              verification tracking
            </p>
          </div>
        </div>

        {/* Right Header Actions: Download & Refresh only */}
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Dropdown
            menu={{ items: downloadMenuItems }}
            trigger={["click"]}
            placement="bottomRight"
            disabled={isLoading || isExporting}
          >
            <Tooltip
              title={
                isExporting
                  ? "Generating Export..."
                  : "Export Report (PDF / Excel)"
              }
            >
              <button
                className={`presales_icon_button ${isExporting ? "is_exporting" : ""}`}
                aria-label="Export Data"
                disabled={isLoading || isExporting}
              >
                {isExporting ? (
                  <RedoOutlined spin style={{ color: "#7c3aed" }} />
                ) : (
                  <FiDownload />
                )}
              </button>
            </Tooltip>
          </Dropdown>

          <Tooltip placement="top" title="Refresh">
            <Button
              className="newreports_refresh_button"
              onClick={handleRefresh}
              aria-label="Refresh Report"
            >
              <RedoOutlined
                className="refresh_icon"
                spin={isRefreshing || isLoading}
              />
            </Button>
          </Tooltip>
        </div>
      </div>

      {/* ====================================================================
          2. Accounts Top-Level Tabs: Summary | Detailed + Date Type Filter
          ==================================================================== */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div className="accounts_main_tabs_bar" style={{ margin: 0 }}>
          <button
            type="button"
            className="accounts_main_tab_btn"
            onClick={() =>
              onSwitchTab &&
              onSwitchTab("summary", {
                selectedDates,
                convenienceFeesType,
                selectedRegionId,
                selectedBranchId,
                selectedUserId: selectedUserIdRef.current || selectedUserId,
              })
            }
          >
            <FiBarChart2 size={15} />
            <span>Summary</span>
          </button>
          <button
            type="button"
            className="accounts_main_tab_btn active"
            onClick={() => onSwitchTab && onSwitchTab("detailed")}
          >
            <FiFileText size={15} />
            <span>Detailed</span>
          </button>
        </div>

        <div className="postsales_datetype_box" style={{ width: "auto" }}>
          <div className="postsales_datetype_toggle">
            <button
              type="button"
              className={`postsales_toggle_btn ${dateType === "date" ? "active" : ""}`}
              onClick={() => handleDateTypeChange("date")}
            >
              Date-Wise
            </button>
            <button
              type="button"
              className={`postsales_toggle_btn ${dateType === "month" ? "active" : ""}`}
              onClick={() => handleDateTypeChange("month")}
            >
              Month-Wise
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          3. Filters Row (Zero clipping/overlap, exact AccountsReport filters)
          ==================================================================== */}
      <Row gutter={[12, 8]} align="middle" style={{ marginTop: 0 }}>
        <Col xs={24} sm={24} md={24} lg={23} xl={23} xxl={20}>
          <Row gutter={12} align="middle">
            <Col flex={"0.8 1 0%"}>
              <div className="postsales_datetype_box">
                <div className="postsales_datetype_toggle">
                  <button
                    type="button"
                    className={`postsales_toggle_btn ${convenienceFeesType === "Yes" ? "active" : ""}`}
                    onClick={() => handleConvenienceFeesChange("Yes")}
                  >
                    Include Conv.Fees
                  </button>
                  <button
                    type="button"
                    className={`postsales_toggle_btn ${convenienceFeesType === "No" ? "active" : ""}`}
                    onClick={() => handleConvenienceFeesChange("No")}
                  >
                    Exclude Conv.Fees
                  </button>
                </div>
              </div>
            </Col>

            <Col flex="1.5 1 0%">
              {isMonthWise ? (
                <CommonDoubleMonthPicker
                  label="Select Months"
                  value={selectedMonths}
                  onChange={(dates) => {
                    if (dates && dates.length === 2 && dates[0] && dates[1]) {
                      setSelectedMonths([
                        dates[0].format("YYYY-MM"),
                        dates[1].format("YYYY-MM"),
                      ]);
                      const customizeDate = customizeStartDateAndEndDate(dates);
                      setSelectedDates(customizeDate);
                      fetchDetailsData({
                        dateType: "month",
                        startDate: customizeDate[0],
                        endDate: customizeDate[1],
                      });
                    } else {
                      const fallbackMonths = getLast3Months();
                      const customizeDate =
                        customizeStartDateAndEndDate(fallbackMonths);
                      setSelectedMonths(fallbackMonths);
                      setSelectedDates(customizeDate);
                      fetchDetailsData({
                        dateType: "month",
                        startDate: customizeDate[0],
                        endDate: customizeDate[1],
                      });
                    }
                  }}
                />
              ) : (
                <CommonMuiCustomDatePicker
                  label="Filter by Date"
                  width="100%"
                  value={selectedDates}
                  onDateChange={(dates) => {
                    setSelectedDates(dates);
                    fetchDetailsData({
                      dateType: "date",
                      startDate: dates?.[0],
                      endDate: dates?.[1],
                    });
                  }}
                />
              )}
            </Col>

            {downlineUsers.length >= 2 && (
              <>
                <Col flex="0.8 1 0%">
                  <CommonSelectField
                    height="33px"
                    label="Select Region"
                    labelMarginTop="0px"
                    labelFontSize="11px"
                    options={regionOptions}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSelectedRegionId(value);
                      setSelectedBranchId(null);
                      prevSelectedUserIdRef.current = "[]";
                      selectedUserIdRef.current = [];
                      setSelectedUserId([]);
                      fetchUsersDropdown(value, null);
                      if (value) {
                        getBranchesData(value);
                      } else {
                        setFilterBranchOptions([]);
                      }
                      fetchDetailsData({
                        regionId: value,
                        branchId: null,
                        user_ids: [],
                      });
                    }}
                    value={selectedRegionId}
                    disableClearable={isRegionDisabled}
                    disabled={isRegionDisabled}
                  />
                </Col>

                <Col flex="0.8 1 0%">
                  <CommonSelectField
                    height="33px"
                    label="Select Branch"
                    labelMarginTop="0px"
                    labelFontSize="11px"
                    options={filterBranchOptions}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSelectedBranchId(value);
                      prevSelectedUserIdRef.current = "[]";
                      selectedUserIdRef.current = [];
                      setSelectedUserId([]);
                      fetchUsersDropdown(selectedRegionId, value);
                      fetchDetailsData({
                        regionId: selectedRegionId,
                        branchId: value,
                        user_ids: [],
                      });
                    }}
                    value={selectedBranchId}
                    disableClearable={false}
                    disabled={selectedRegionId == 3}
                  />
                </Col>

                <Col flex="1 1 0%">
                  <CommonMultiSelectField
                    height="34px"
                    label="Select User"
                    labelMarginTop="1px"
                    labelFontSize="11px"
                    width="100%"
                    options={accountsUsers}
                    onChange={handleSelectUser}
                    onBlur={handleSelectUserBlur}
                    value={selectedUserId}
                  />
                </Col>
              </>
            )}
          </Row>
        </Col>
      </Row>

      <Divider className="customer_statusupdate_divider" />

      {/* ====================================================================
          4. Content Area (Skeleton OR KPIs + Strip + Ledger Card)
          ==================================================================== */}
      {isLoading ? (
        <AccountsDetailsSkeleton />
      ) : (
        <>
          {/* Primary 4 Executive KPI Cards: Sale Volume, Collection, Pending, Total Collection */}
          <Row gutter={[16, 16]}>
            {/* Card 1: Sale Volume */}
            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Sale Volume</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#4f46e5", marginTop: 2 }}
                    >
                      {formatINR(parsedData.totals.sale_volume)}
                    </h3>
                  </div>
                  <div
                    className="presales_stat_icon_wrapper"
                    style={{ background: "#eef2ff", color: "#4f46e5" }}
                  >
                    <FiTrendingUp size={19} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <HiOutlineSparkles size={12} />
                    <span className="presales_avg_label">Avg/Cust:</span>
                    <strong className="presales_avg_val">
                      {formatINR(parsedData.totals.avg_ticket)}
                    </strong>
                  </span>
                  <span className="presales_stat_subtext">
                    {formatCount(parsedData.totals.customer_count)} customers
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 2: Collection */}
            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Collection</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#059669", marginTop: 2 }}
                    >
                      {formatINR(parsedData.totals.collection)}
                    </h3>
                  </div>
                  <div
                    className="presales_stat_icon_wrapper"
                    style={{ background: "#ecfdf5", color: "#059669" }}
                  >
                    <FaRupeeSign size={18} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span
                    className="presales_badge"
                    style={{
                      background: "#ecfdf5",
                      color: "#047857",
                      border: "1px solid #a7f3d0",
                    }}
                  >
                    {parsedData.totals.settled_collection_ratio}% of Sale Vol
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 3: Pending */}
            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Pending</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#e11d48", marginTop: 2 }}
                    >
                      {formatINR(parsedData.totals.pending_payment)}
                    </h3>
                  </div>
                  <div
                    className="presales_stat_icon_wrapper"
                    style={{ background: "#fff1f2", color: "#e11d48" }}
                  >
                    <FiClock size={19} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span
                    className="presales_badge"
                    style={{
                      background: "#fff1f2",
                      color: "#be123c",
                      border: "1px solid #fecdd3",
                    }}
                  >
                    {parsedData.totals.pending_ratio}% Outstanding
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 4: Total Collection */}
            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Total Collection</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#7c3aed", marginTop: 2 }}
                    >
                      {formatINR(parsedData.totals.total_collection)}
                    </h3>
                  </div>
                  <div
                    className="presales_stat_icon_wrapper"
                    style={{ background: "#f5f3ff", color: "#7c3aed" }}
                  >
                    <TbTargetArrow size={19} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span
                    className="presales_badge"
                    style={{
                      background: "#f5f3ff",
                      color: "#6d28d9",
                      border: "1px solid #ddd6fe",
                    }}
                  >
                    {isMonthWise ? "Monthly Avg" : "Daily Avg"}:{" "}
                    {formatINR(parsedData.totals.daily_coll_avg)}
                  </span>
                </div>
              </div>
            </Col>
          </Row>

          {/* Secondary Audit, Tax & Payment Type Strip */}
          <div className="accounts_details_audit_strip">
            <div className="accounts_audit_item">
              <span
                className="accounts_audit_dot"
                style={{ background: "#4f46e5" }}
              />
              <div>
                <div className="accounts_audit_label">Course Fees (Gross)</div>
                <div className="accounts_audit_val">
                  {formatINR(parsedData.totals.course_fees)}
                </div>
              </div>
            </div>

            <div className="accounts_audit_divider" />

            <div className="accounts_audit_item">
              <span
                className="accounts_audit_dot"
                style={{ background: "#64748b" }}
              />
              <div>
                <div className="accounts_audit_label">GST Tax Component</div>
                <div className="accounts_audit_val">
                  {formatINR(parsedData.totals.gst_amount)}
                </div>
              </div>
            </div>

            <div className="accounts_audit_divider" />

            <div className="accounts_audit_item">
              <span
                className="accounts_audit_dot"
                style={{ background: "#0284c7" }}
              />
              <div>
                <div className="accounts_audit_label">New Payment</div>
                <div
                  className="accounts_audit_val"
                  style={{ color: "#0284c7" }}
                >
                  {formatINR(parsedData.totals.new_payment)}
                </div>
              </div>
            </div>

            <div className="accounts_audit_divider" />

            <div className="accounts_audit_item">
              <span
                className="accounts_audit_dot"
                style={{ background: "#ea580c" }}
              />
              <div>
                <div className="accounts_audit_label">Re-Payment</div>
                <div
                  className="accounts_audit_val"
                  style={{ color: "#ea580c" }}
                >
                  {formatINR(parsedData.totals.re_payment)}
                </div>
              </div>
            </div>

            <div className="accounts_audit_divider" />

            <div className="accounts_audit_item">
              <span
                className="accounts_audit_dot"
                style={{ background: "#10b981" }}
              />
              <div>
                <div className="accounts_audit_label">Verified</div>
                <div
                  className="accounts_audit_val"
                  style={{ color: "#059669" }}
                >
                  {formatINR(parsedData.totals.verified)}
                </div>
              </div>
            </div>

            <div className="accounts_audit_divider" />

            <div className="accounts_audit_item">
              <span
                className="accounts_audit_dot"
                style={{ background: "#f59e0b" }}
              />
              <div>
                <div className="accounts_audit_label">Need to Verify</div>
                <div
                  className="accounts_audit_val"
                  style={{ color: "#d97706" }}
                >
                  {formatINR(parsedData.totals.need_to_verify)}
                </div>
              </div>
            </div>

            <div className="accounts_audit_divider" />

            <div className="accounts_audit_item">
              <span
                className="accounts_audit_dot"
                style={{ background: "#ef4444" }}
              />
              <div>
                <div className="accounts_audit_label">Rejected</div>
                <div
                  className="accounts_audit_val"
                  style={{ color: "#dc2626" }}
                >
                  {formatINR(parsedData.totals.rejected)}
                </div>
              </div>
            </div>

            <div className="accounts_audit_divider" />

            <div className="accounts_audit_item" style={{ minWidth: 100 }}>
              <span
                className="accounts_audit_dot"
                style={{ background: "#7c3aed" }}
              />
              <div>
                <div className="accounts_audit_label">Admissions</div>
                <div
                  className="accounts_audit_val"
                  style={{ color: "#7c3aed" }}
                >
                  {formatCount(parsedData.totals.admission_total)}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Ledger Card */}
          <div className="accounts_details_ledger_card">
            <div
              className="accounts_details_toolbar"
              style={{ justifyContent: "start" }}
            >
              <div className="accounts_details_subtabs">
                <button
                  type="button"
                  className={`accounts_details_subtab_btn ${uiSubTab === "daily" ? "active" : ""}`}
                  onClick={() => handleSubTabChange("daily")}
                >
                  <FiCalendar size={14} />
                  <span>
                    {isMonthWise ? "Month-Wise Ledger" : "Date-Wise Ledger"}
                  </span>
                  <span className="accounts_details_count_pill">
                    {filteredDaily.length}
                  </span>
                </button>

                <button
                  type="button"
                  className={`accounts_details_subtab_btn ${uiSubTab === "branches" ? "active" : ""}`}
                  onClick={() => handleSubTabChange("branches")}
                >
                  <HiOutlineBuildingOffice2 size={15} />
                  <span>Branch Breakdown</span>
                  <span className="accounts_details_count_pill">
                    {filteredBranches.length}
                  </span>
                </button>

                <button
                  type="button"
                  className={`accounts_details_subtab_btn ${uiSubTab === "counsellors" ? "active" : ""}`}
                  onClick={() => handleSubTabChange("counsellors")}
                >
                  <FiUsers size={14} />
                  <span>User Ledger</span>
                  <span className="accounts_details_count_pill">
                    {filteredCounsellors.length}
                  </span>
                </button>
              </div>

              <div className="accounts_details_toolbar_right">
                {(uiSubTab === "branches" || uiSubTab === "counsellors") && (
                  <div
                    className="accounts_details_subtabs"
                    style={{ padding: 3 }}
                  >
                    <button
                      type="button"
                      className={`accounts_details_subtab_btn ${
                        (uiSubTab === "branches"
                          ? uiBranchViewMode
                          : uiCounsellorViewMode) === "grouped"
                          ? "active"
                          : ""
                      }`}
                      style={{ padding: "4px 12px", fontSize: "12px" }}
                      onClick={() => handleViewModeChange(uiSubTab, "grouped")}
                    >
                      Summary
                    </button>
                    <button
                      type="button"
                      className={`accounts_details_subtab_btn ${
                        (uiSubTab === "branches"
                          ? uiBranchViewMode
                          : uiCounsellorViewMode) === "datewise"
                          ? "active"
                          : ""
                      }`}
                      style={{ padding: "4px 12px", fontSize: "12px" }}
                      onClick={() => handleViewModeChange(uiSubTab, "datewise")}
                    >
                      {isMonthWise ? "Month-Wise" : "Date-Wise"}
                    </button>
                  </div>
                )}

                <Input
                  prefix={<FiSearch style={{ color: "#94a3b8" }} />}
                  placeholder={
                    uiSubTab === "daily"
                      ? isMonthWise
                        ? "Search month or cycle..."
                        : "Search date or day..."
                      : uiSubTab === "branches"
                        ? "Search branch or region..."
                        : "Search user, ID or branch..."
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  allowClear
                  style={{
                    width: 250,
                    height: 34,
                    borderRadius: 8,
                    fontSize: 12.5,
                  }}
                />
              </div>
            </div>

            {((uiSubTab === "branches" && uiBranchViewMode === "datewise") ||
              (uiSubTab === "counsellors" &&
                uiCounsellorViewMode === "datewise")) && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 10,
                  padding: "10px 18px",
                  background: "#ffffff",
                  borderBottom: "1px solid #f1f5f9",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: "11.5px",
                      fontWeight: 700,
                      color: "#64748b",
                      marginRight: 4,
                    }}
                  >
                    Metric:
                  </span>
                  {MATRIX_METRICS.map((m) => {
                    const isActive = uiMatrixMetric === m.key;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => handleMatrixMetricChange(m.key)}
                        style={{
                          padding: "4px 11px",
                          borderRadius: 999,
                          border: isActive
                            ? `1px solid ${m.color}`
                            : "1px solid #e2e8f0",
                          background: isActive ? `${m.color}14` : "#f8fafc",
                          color: isActive ? m.color : "#475569",
                          fontSize: "11.5px",
                          fontWeight: isActive ? 700 : 600,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                <span
                  style={{
                    fontSize: "11.5px",
                    color: "#64748b",
                    fontWeight: 500,
                  }}
                >
                  {uiSubTab === "branches"
                    ? `${matrixDatesForBranches.length} horizontal ${isMonthWise ? "month" : "date"} columns (hover any amount for full breakdown)`
                    : `${matrixDatesForCounsellors.length} horizontal ${isMonthWise ? "month" : "date"} columns (hover any amount for full breakdown)`}
                </span>
              </div>
            )}

            <div
              className={`accounts_table_stage ${isViewPending ? "is-pending" : ""}`}
            >
              {/* Sub-Tab 1: Date-Wise Ledger */}
              {activeSubTab === "daily" && (
                <div key="tab-daily" className="accounts_table_fade_in">
                  <CommonTable
                    className="accounts_details_table"
                    rowKey="key"
                    checkBox="false"
                    floatingScrollOnPageScroll={true}
                    columns={dailyColumns}
                    dataSource={filteredDaily}
                    scroll={{
                      x: dailyColumns.reduce(
                        (total, col) => total + (col.width || 135),
                        48,
                      ),
                    }}
                    limit={dailyPagination.limit}
                    page_number={dailyPagination.page}
                    totalPageNumber={filteredDaily.length}
                    pageSizeOptions={["10", "15", "31", "60"]}
                    showTotal={(total) =>
                      `Showing ${total} ${isMonthWise ? "Months" : "Days"}`
                    }
                    onPaginationChange={({ page, limit }) =>
                      setDailyPagination({ page, limit })
                    }
                    summary={() => (
                      <Table.Summary>
                        <Table.Summary.Row>
                          <Table.Summary.Cell index={0} />
                          <Table.Summary.Cell index={1}>
                            GRAND TOTAL
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={2} align="right">
                            <span style={{ color: "#4f46e5" }}>
                              {formatINR(parsedData.totals.sale_volume)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <span style={{ color: "#059669" }}>
                              {formatINR(parsedData.totals.collection)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <span style={{ color: "#dc2626" }}>
                              {formatINR(parsedData.totals.pending_payment)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right">
                            <span style={{ color: "#0284c7" }}>
                              {formatINR(parsedData.totals.new_payment)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={6} align="right">
                            <span style={{ color: "#ea580c" }}>
                              {formatINR(parsedData.totals.re_payment)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={7} align="right">
                            <span style={{ color: "#7c3aed" }}>
                              {formatINR(parsedData.totals.total_collection)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={8} align="center">
                            <Tag color="success" style={{ margin: 0 }}>
                              ✓ {formatINR(parsedData.totals.verified)}
                            </Tag>
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )}
                    expandable={{
                      expandIcon: ({ expanded, onExpand, record }) =>
                        record.regions && record.regions.length > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => onExpand(record, e)}
                            style={{
                              border: "1px solid #cbd5e1",
                              background: expanded ? "#eef2ff" : "#ffffff",
                              borderRadius: 6,
                              width: 22,
                              height: 22,
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                              color: expanded ? "#4f46e5" : "#475569",
                              padding: 0,
                            }}
                          >
                            {expanded ? (
                              <FiChevronDown size={13} />
                            ) : (
                              <FiChevronRight size={13} />
                            )}
                          </button>
                        ) : null,
                      expandedRowRender: (record) => (
                        <div
                          style={{
                            padding: "12px 16px",
                            background: "#f8fafc",
                            borderRadius: 10,
                            border: "1px dashed #cbd5e1",
                          }}
                        >
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: 700,
                              color: "#1e293b",
                              marginBottom: 10,
                            }}
                          >
                            Regional & Branch Activity — {record.displayDate} (
                            {record.weekday})
                          </div>
                          <Row gutter={[12, 12]}>
                            {(record.regions || []).map((reg, rIdx) => (
                              <Col
                                xs={24}
                                sm={12}
                                lg={8}
                                key={reg.region_id || rIdx}
                              >
                                <div
                                  style={{
                                    background: "#ffffff",
                                    borderRadius: 8,
                                    border: "1px solid #e2e8f0",
                                    padding: "10px 12px",
                                    height: "100%",
                                  }}
                                >
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      paddingBottom: 6,
                                      marginBottom: 6,
                                      borderBottom: "1px solid #f1f5f9",
                                    }}
                                  >
                                    <strong
                                      style={{
                                        fontSize: "12.5px",
                                        color: "#0f172a",
                                      }}
                                    >
                                      {reg.region}
                                    </strong>
                                    <div
                                      style={{
                                        display: "flex",
                                        gap: 16,
                                        alignItems: "center",
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontSize: 13,
                                          color: "#4f46e5",
                                          fontWeight: 700,
                                        }}
                                      >
                                        Sale: {formatINR(reg.sale_volume)}
                                      </span>

                                      <span
                                        style={{
                                          fontSize: 13,
                                          color: "#7c3aed",
                                          fontWeight: 700,
                                        }}
                                      >
                                        Total Coll:{" "}
                                        {formatINR(reg.total_collection)}
                                      </span>
                                    </div>
                                  </div>
                                  {(reg.branches || []).map((br, bIdx) => (
                                    <div
                                      key={br.branch_id || bIdx}
                                      style={{ marginBottom: 6 }}
                                    >
                                      <div
                                        style={{
                                          display: "flex",
                                          justifyContent: "space-between",
                                          fontSize: "11.5px",
                                          color: "#334155",
                                          fontWeight: 600,
                                        }}
                                      >
                                        <span>{br.branch_name}</span>
                                        <span>
                                          {formatINR(br.sale_volume)} /{" "}
                                          <span style={{ color: "#7c3aed" }}>
                                            {formatINR(br.total_collection)}
                                          </span>
                                        </span>
                                      </div>
                                      {(br.users || []).length > 0 && (
                                        <div
                                          style={{
                                            paddingLeft: 10,
                                            marginTop: 2,
                                          }}
                                        >
                                          {br.users.map((u, uIdx) => (
                                            <div
                                              key={u.user_id || uIdx}
                                              style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                fontSize: "10.5px",
                                                color: "#64748b",
                                                marginBottom: "6px",
                                              }}
                                            >
                                              <span>
                                                {u.view_user_id} - {u.user_name}
                                              </span>
                                              <span>
                                                {formatINR(u.sale_volume)} /{" "}
                                                {formatINR(u.total_collection)}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </Col>
                            ))}
                          </Row>
                        </div>
                      ),
                      rowExpandable: (record) =>
                        record.regions && record.regions.length > 0,
                    }}
                  />
                </div>
              )}

              {/* Sub-Tab 2: Branch Breakdown */}
              {activeSubTab === "branches" &&
                (branchViewMode === "grouped" ? (
                  <div
                    key="tab-branches-grouped"
                    className="accounts_table_fade_in"
                  >
                    <CommonTable
                      className="accounts_details_table"
                      rowKey="key"
                      checkBox="false"
                      floatingScrollOnPageScroll={true}
                      columns={branchColumns}
                      dataSource={filteredBranches}
                      scroll={{
                        x: branchColumns.reduce(
                          (total, col) => total + (col.width || 135),
                          48,
                        ),
                      }}
                      limit={branchPagination.limit}
                      page_number={branchPagination.page}
                      totalPageNumber={filteredBranches.length}
                      pageSizeOptions={["10", "15", "30", "50"]}
                      showTotal={(total) => `Showing ${total} Branches`}
                      onPaginationChange={({ page, limit }) =>
                        setBranchPagination({ page, limit })
                      }
                      summary={() => (
                        <Table.Summary>
                          <Table.Summary.Row>
                            <Table.Summary.Cell index={0} />
                            <Table.Summary.Cell index={1} align="center">
                              Σ
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={2} colSpan={2}>
                              ALL BRANCHES ({filteredBranches.length})
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={4} align="right">
                              <span style={{ color: "#4f46e5" }}>
                                {formatINR(branchGroupedTotals.sale_volume)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={5} align="center">
                              {formatCount(branchGroupedTotals.customer_count)}
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={6} align="right">
                              <span style={{ color: "#059669" }}>
                                {formatINR(branchGroupedTotals.collection)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={7} align="right">
                              <span style={{ color: "#dc2626" }}>
                                {formatINR(branchGroupedTotals.pending_payment)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={8} align="right">
                              <span style={{ color: "#0284c7" }}>
                                {formatINR(branchGroupedTotals.new_payment)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={9} align="right">
                              <span style={{ color: "#ea580c" }}>
                                {formatINR(branchGroupedTotals.re_payment)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={10} align="right">
                              <span style={{ color: "#7c3aed" }}>
                                {formatINR(
                                  branchGroupedTotals.total_collection,
                                )}
                              </span>
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                      expandable={{
                        expandIcon: ({ expanded, onExpand, record }) =>
                          record.dailyHistory?.length > 0 ||
                          record.users?.length > 0 ? (
                            <button
                              type="button"
                              onClick={(e) => onExpand(record, e)}
                              style={{
                                border: "1px solid #cbd5e1",
                                background: expanded ? "#eef2ff" : "#ffffff",
                                borderRadius: 6,
                                width: 22,
                                height: 22,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                color: expanded ? "#4f46e5" : "#475569",
                                padding: 0,
                              }}
                            >
                              {expanded ? (
                                <FiChevronDown size={13} />
                              ) : (
                                <FiChevronRight size={13} />
                              )}
                            </button>
                          ) : null,
                        expandedRowRender: (record) => (
                          <BranchExpandedPanel
                            branch={record}
                            isMonthWise={isMonthWise}
                          />
                        ),
                      }}
                    />
                  </div>
                ) : (
                  <div
                    key="tab-branches-datewise"
                    className="accounts_table_fade_in"
                  >
                    <CommonTable
                      className="accounts_details_table"
                      rowKey="key"
                      checkBox="false"
                      floatingScrollOnPageScroll={true}
                      columns={branchHorizontalColumns}
                      dataSource={filteredBranches}
                      scroll={{
                        x: branchHorizontalColumns.reduce(
                          (total, col) => total + (col.width || 112),
                          0,
                        ),
                      }}
                      limit={branchPagination.limit}
                      page_number={branchPagination.page}
                      totalPageNumber={filteredBranches.length}
                      pageSizeOptions={["10", "15", "30", "50"]}
                      showTotal={(total) =>
                        `Showing ${total} Branches × ${matrixDatesForBranches.length} Dates`
                      }
                      onPaginationChange={({ page, limit }) =>
                        setBranchPagination({ page, limit })
                      }
                      summary={() => (
                        <Table.Summary>
                          <Table.Summary.Row>
                            <Table.Summary.Cell index={0} align="center">
                              Σ
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={1} colSpan={2}>
                              ALL BRANCHES ({filteredBranches.length})
                            </Table.Summary.Cell>
                            {matrixDatesForBranches.map((d, dIdx) => {
                              const colSum =
                                branchMatrixTotals.perDate[d.key] || 0;
                              return (
                                <Table.Summary.Cell
                                  key={`br-sum-${d.key}`}
                                  index={3 + dIdx}
                                  align="right"
                                >
                                  <span
                                    style={{
                                      color:
                                        colSum > 0
                                          ? activeMetricConfig.color
                                          : "#94a3b8",
                                    }}
                                  >
                                    {colSum > 0 ? formatINR(colSum) : "–"}
                                  </span>
                                </Table.Summary.Cell>
                              );
                            })}
                            <Table.Summary.Cell
                              index={3 + matrixDatesForBranches.length}
                              align="right"
                            >
                              <span style={{ color: activeMetricConfig.color }}>
                                {formatINR(branchMatrixTotals.grandTotal)}
                              </span>
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />
                  </div>
                ))}

              {/* Sub-Tab 3: User Ledger */}
              {activeSubTab === "counsellors" &&
                (counsellorViewMode === "grouped" ? (
                  <div
                    key="tab-users-grouped"
                    className="accounts_table_fade_in"
                  >
                    <CommonTable
                      className="accounts_details_table"
                      rowKey="key"
                      checkBox="false"
                      floatingScrollOnPageScroll={true}
                      columns={counsellorColumns}
                      dataSource={filteredCounsellors}
                      scroll={{
                        x: counsellorColumns.reduce(
                          (total, col) => total + (col.width || 135),
                          48,
                        ),
                      }}
                      limit={counsellorPagination.limit}
                      page_number={counsellorPagination.page}
                      totalPageNumber={filteredCounsellors.length}
                      pageSizeOptions={["10", "20", "50", "100"]}
                      showTotal={(total) => `Showing ${total} Users`}
                      onPaginationChange={({ page, limit }) =>
                        setCounsellorPagination({ page, limit })
                      }
                      summary={() => (
                        <Table.Summary>
                          <Table.Summary.Row>
                            <Table.Summary.Cell index={0} />
                            <Table.Summary.Cell index={1} align="center">
                              Σ
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={2} colSpan={3}>
                              TOTAL ({filteredCounsellors.length} Users)
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={5} align="right">
                              <span style={{ color: "#4f46e5" }}>
                                {formatINR(counsellorGroupedTotals.sale_volume)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={6} align="right">
                              <span style={{ color: "#059669" }}>
                                {formatINR(counsellorGroupedTotals.collection)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={7} align="right">
                              <span style={{ color: "#dc2626" }}>
                                {formatINR(
                                  counsellorGroupedTotals.pending_payment,
                                )}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={8} align="right">
                              <span style={{ color: "#0284c7" }}>
                                {formatINR(counsellorGroupedTotals.new_payment)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={9} align="right">
                              <span style={{ color: "#ea580c" }}>
                                {formatINR(counsellorGroupedTotals.re_payment)}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={10} align="right">
                              <span style={{ color: "#7c3aed" }}>
                                {formatINR(
                                  counsellorGroupedTotals.total_collection,
                                )}
                              </span>
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                      expandable={{
                        expandIcon: ({ expanded, onExpand, record }) =>
                          record.dailyHistory &&
                          record.dailyHistory.length > 0 ? (
                            <button
                              type="button"
                              onClick={(e) => onExpand(record, e)}
                              style={{
                                border: "1px solid #cbd5e1",
                                background: expanded ? "#eef2ff" : "#ffffff",
                                borderRadius: 6,
                                width: 22,
                                height: 22,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                color: expanded ? "#4f46e5" : "#475569",
                                padding: 0,
                              }}
                            >
                              {expanded ? (
                                <FiChevronDown size={13} />
                              ) : (
                                <FiChevronRight size={13} />
                              )}
                            </button>
                          ) : null,
                        expandedRowRender: (record) => (
                          <CounsellorExpandedPanel
                            counsellor={record}
                            isMonthWise={isMonthWise}
                          />
                        ),
                      }}
                    />
                  </div>
                ) : (
                  <div
                    key="tab-users-datewise"
                    className="accounts_table_fade_in"
                  >
                    <CommonTable
                      className="accounts_details_table"
                      rowKey="key"
                      checkBox="false"
                      floatingScrollOnPageScroll={true}
                      columns={counsellorHorizontalColumns}
                      dataSource={filteredCounsellors}
                      scroll={{
                        x: counsellorHorizontalColumns.reduce(
                          (total, col) => total + (col.width || 112),
                          0,
                        ),
                      }}
                      limit={counsellorPagination.limit}
                      page_number={counsellorPagination.page}
                      totalPageNumber={filteredCounsellors.length}
                      pageSizeOptions={["10", "20", "50", "100"]}
                      showTotal={(total) =>
                        `Showing ${total} Users × ${matrixDatesForCounsellors.length} Dates`
                      }
                      onPaginationChange={({ page, limit }) =>
                        setCounsellorPagination({ page, limit })
                      }
                      summary={() => (
                        <Table.Summary>
                          <Table.Summary.Row>
                            <Table.Summary.Cell index={0} align="center">
                              Σ
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={1} colSpan={3}>
                              TOTAL ({filteredCounsellors.length} Users)
                            </Table.Summary.Cell>
                            {matrixDatesForCounsellors.map((d, dIdx) => {
                              const colSum =
                                counsellorMatrixTotals.perDate[d.key] || 0;
                              return (
                                <Table.Summary.Cell
                                  key={`usr-sum-${d.key}`}
                                  index={4 + dIdx}
                                  align="right"
                                >
                                  <span
                                    style={{
                                      color:
                                        colSum > 0
                                          ? activeMetricConfig.color
                                          : "#94a3b8",
                                    }}
                                  >
                                    {colSum > 0 ? formatINR(colSum) : "–"}
                                  </span>
                                </Table.Summary.Cell>
                              );
                            })}
                            <Table.Summary.Cell
                              index={4 + matrixDatesForCounsellors.length}
                              align="right"
                            >
                              <span style={{ color: activeMetricConfig.color }}>
                                {formatINR(counsellorMatrixTotals.grandTotal)}
                              </span>
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />
                  </div>
                ))}
            </div>
          </div>
          <MatrixHoverTooltip ref={matrixTooltipRef} />
        </>
      )}

      {/* ====================================================================
          5. Off-Screen Tabular PDF Export Pages (Paginated cleanly)
          ==================================================================== */}
      <div
        style={{
          position: "fixed",
          left: "-99999px",
          top: 0,
          width: 800,
          background: "#ffffff",
          zIndex: -1,
          pointerEvents: "none",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        {isExporting &&
          (() => {
            const PDF_PAGE_STYLE = {
              width: 800,
              height: 1130,
              padding: "32px 36px",
              background: "#ffffff",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            };

            const sDateStr = selectedDates?.[0]
              ? moment(selectedDates[0]).format("DD MMM YYYY")
              : "";
            const eDateStr = selectedDates?.[1]
              ? moment(selectedDates[1]).format("DD MMM YYYY")
              : "";
            const pdfDateRange =
              sDateStr && eDateStr ? `${sDateStr} - ${eDateStr}` : "";

            const chunkArray = (arr, size) => {
              const out = [];
              for (let i = 0; i < arr.length; i += size) {
                out.push(arr.slice(i, i + size));
              }
              return out.length > 0 ? out : [[]];
            };

            const renderPdfSectionHeader = (
              title,
              subtitle,
              accent = "#4f46e5",
            ) => (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  borderBottom: `2px solid ${accent}`,
                  paddingBottom: 8,
                  marginBottom: 14,
                }}
              >
                <div>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 16,
                      fontWeight: 800,
                      color: accent === "#0f172a" ? "#0f172a" : "#1e1b4b",
                    }}
                  >
                    {title}
                  </h2>
                  {subtitle && (
                    <div
                      style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}
                    >
                      {subtitle}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    textAlign: "right",
                    fontSize: 9.5,
                    color: "#475569",
                    lineHeight: 1.4,
                  }}
                >
                  <div style={{ fontWeight: 700, color: "#4f46e5" }}>
                    {pdfDateRange}
                  </div>
                  <div>Conv. Fees: {convenienceFeesType}</div>
                </div>
              </div>
            );

            const pdfPages = [];

            // -----------------------------------------------------------------
            // SECTION 1: KPI Summary & Daily Date-Wise Ledger
            // -----------------------------------------------------------------
            const dailyList = parsedData.dailySummary || [];
            const dailyFirstLimit = 29;
            const dailyContLimit = 38;
            const dailyChunks = [];
            if (dailyList.length <= dailyFirstLimit) {
              dailyChunks.push(dailyList);
            } else {
              dailyChunks.push(dailyList.slice(0, dailyFirstLimit));
              for (
                let i = dailyFirstLimit;
                i < dailyList.length;
                i += dailyContLimit
              ) {
                dailyChunks.push(dailyList.slice(i, i + dailyContLimit));
              }
            }

            dailyChunks.forEach((dChunk, dChunkIdx) => {
              const isFirstDaily = dChunkIdx === 0;
              const isLastDaily = dChunkIdx === dailyChunks.length - 1;
              pdfPages.push(
                <div
                  key={`pdf-daily-${dChunkIdx}`}
                  className="accounts_pdf_page"
                  style={PDF_PAGE_STYLE}
                >
                  <div>
                    {isFirstDaily ? (
                      <>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            borderBottom: "2px solid #4f46e5",
                            paddingBottom: 10,
                            marginBottom: 14,
                          }}
                        >
                          <div>
                            <h2
                              style={{
                                margin: 0,
                                fontSize: 18,
                                fontWeight: 800,
                                color: "#1e1b4b",
                              }}
                            >
                              ACCOUNTS DETAILED REPORT
                            </h2>
                            <div
                              style={{
                                fontSize: 11,
                                color: "#64748b",
                                marginTop: 2,
                              }}
                            >
                              {isMonthWise
                                ? "Month-Wise Financial Audit Ledger"
                                : "Date-Wise Financial Audit Ledger"}
                            </div>
                          </div>
                          <div
                            style={{
                              textAlign: "right",
                              fontSize: 10.5,
                              color: "#475569",
                            }}
                          >
                            <div style={{ fontWeight: 700, color: "#4f46e5" }}>
                              {pdfDateRange}
                            </div>
                            <div>Conv. Fees: {convenienceFeesType}</div>
                          </div>
                        </div>

                        {/* 4 KPI Cards */}
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(4, 1fr)",
                            gap: 8,
                            marginBottom: 16,
                          }}
                        >
                          {[
                            {
                              label: "SALE VOLUME",
                              val: formatINR(parsedData.totals.sale_volume),
                              color: "#4f46e5",
                              bg: "#f5f3ff",
                            },
                            {
                              label: "COLLECTION",
                              val: formatINR(parsedData.totals.collection),
                              color: "#059669",
                              bg: "#ecfdf5",
                            },
                            {
                              label: "PENDING PAYMENT",
                              val: formatINR(parsedData.totals.pending_payment),
                              color: "#dc2626",
                              bg: "#fef2f2",
                            },
                            {
                              label: "TOTAL COLLECTION",
                              val: formatINR(
                                parsedData.totals.total_collection,
                              ),
                              color: "#059669",
                              bg: "#ecfdf5",
                            },
                          ].map((k) => (
                            <div
                              key={k.label}
                              style={{
                                background: k.bg,
                                padding: "8px 10px",
                                borderRadius: 6,
                                border: "1px solid #e2e8f0",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 8.5,
                                  fontWeight: 700,
                                  color: "#475569",
                                }}
                              >
                                {k.label}
                              </div>
                              <div
                                style={{
                                  fontSize: 13,
                                  fontWeight: 800,
                                  color: k.color,
                                  marginTop: 2,
                                }}
                              >
                                {k.val}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      renderPdfSectionHeader(
                        `${isMonthWise ? "MONTH-WISE" : "DATE-WISE"} FINANCIAL AUDIT LEDGER (${dChunkIdx + 1}/${dailyChunks.length})`,
                        `${dailyList.length} ${isMonthWise ? "Months" : "Days"} Breakdown — Continued`,
                        "#4f46e5",
                      )
                    )}

                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 9,
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#1e1b4b", color: "#ffffff" }}>
                          <th style={{ padding: "6px 6px", textAlign: "left" }}>
                            {isMonthWise ? "Month" : "Date"}
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Sale Vol.
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Course Fees
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            GST
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Collection
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Pending
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            New Pay
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Re-Pay
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Total Coll.
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dChunk.map((d, idx) => (
                          <tr
                            key={d.key}
                            style={{
                              background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                              borderBottom: "1px solid #e2e8f0",
                            }}
                          >
                            <td style={{ padding: "5px 6px", fontWeight: 600 }}>
                              {d.displayDate}
                              {d.weekday ? ` (${d.weekday})` : ""}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#4f46e5",
                                fontWeight: 700,
                              }}
                            >
                              {formatINR(d.sale_volume)}
                            </td>
                            <td
                              style={{ padding: "5px 6px", textAlign: "right" }}
                            >
                              {formatINR(d.course_fees)}
                            </td>
                            <td
                              style={{ padding: "5px 6px", textAlign: "right" }}
                            >
                              {formatINR(d.gst_amount)}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatINR(d.collection)}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#dc2626",
                              }}
                            >
                              {formatINR(d.pending_payment)}
                            </td>
                            <td
                              style={{ padding: "5px 6px", textAlign: "right" }}
                            >
                              {formatINR(d.new_payment)}
                            </td>
                            <td
                              style={{ padding: "5px 6px", textAlign: "right" }}
                            >
                              {formatINR(d.re_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#7c3aed",
                                fontWeight: 700,
                              }}
                            >
                              {formatINR(d.total_collection)}
                            </td>
                          </tr>
                        ))}

                        {isLastDaily && (
                          <tr
                            style={{
                              background: "#f5f3ff",
                              borderTop: "2px solid #4f46e5",
                              fontWeight: 800,
                            }}
                          >
                            <td
                              style={{ padding: "5.5px 6px", color: "#1e1b4b" }}
                            >
                              GRAND TOTAL
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                                color: "#4f46e5",
                              }}
                            >
                              {formatINR(parsedData.totals.sale_volume)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.course_fees)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.gst_amount)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatINR(parsedData.totals.collection)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                                color: "#dc2626",
                              }}
                            >
                              {formatINR(parsedData.totals.pending_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.new_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.re_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 6px",
                                textAlign: "right",
                                color: "#7c3aed",
                              }}
                            >
                              {formatINR(parsedData.totals.total_collection)}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>,
              );
            });

            // -----------------------------------------------------------------
            // SECTION 2: Branch Performance Breakdown (Summary)
            // -----------------------------------------------------------------
            const branchList = parsedData.allBranches || [];
            const branchChunks = chunkArray(branchList, 36);
            branchChunks.forEach((bChunk, bChunkIdx) => {
              const isLastBranchChunk = bChunkIdx === branchChunks.length - 1;
              pdfPages.push(
                <div
                  key={`pdf-branch-summary-${bChunkIdx}`}
                  className="accounts_pdf_page"
                  style={PDF_PAGE_STYLE}
                >
                  <div>
                    {renderPdfSectionHeader(
                      `BRANCH PERFORMANCE BREAKDOWN — SUMMARY${
                        branchChunks.length > 1
                          ? ` (${bChunkIdx + 1}/${branchChunks.length})`
                          : ""
                      }`,
                      `${branchList.length} Branches Total`,
                      "#4f46e5",
                    )}
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 9.5,
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#4338ca", color: "#ffffff" }}>
                          <th style={{ padding: "6px 6px", textAlign: "left" }}>
                            Branch
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "center" }}
                          >
                            Region
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "center" }}
                          >
                            Cust
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Sale Vol.
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Collection
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Pending
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            New Pay
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Re-Pay
                          </th>
                          <th
                            style={{ padding: "6px 6px", textAlign: "right" }}
                          >
                            Total Coll.
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {bChunk.map((b, idx) => (
                          <tr
                            key={b.id || idx}
                            style={{
                              background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                              borderBottom: "1px solid #e2e8f0",
                            }}
                          >
                            <td style={{ padding: "5px 6px", fontWeight: 700 }}>
                              {b.name}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "center",
                              }}
                            >
                              {b.region_name}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "center",
                              }}
                            >
                              {b.customer_count}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#4f46e5",
                                fontWeight: 700,
                              }}
                            >
                              {formatINR(b.sale_volume)}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatINR(b.collection)}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#dc2626",
                              }}
                            >
                              {formatINR(b.pending_payment)}
                            </td>
                            <td
                              style={{ padding: "5px 6px", textAlign: "right" }}
                            >
                              {formatINR(b.new_payment)}
                            </td>
                            <td
                              style={{ padding: "5px 6px", textAlign: "right" }}
                            >
                              {formatINR(b.re_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5px 6px",
                                textAlign: "right",
                                color: "#7c3aed",
                                fontWeight: 700,
                              }}
                            >
                              {formatINR(b.total_collection)}
                            </td>
                          </tr>
                        ))}

                        {isLastBranchChunk && (
                          <tr
                            style={{
                              background: "#f5f3ff",
                              borderTop: "2px solid #4f46e5",
                              fontWeight: 800,
                            }}
                          >
                            <td
                              colSpan={2}
                              style={{ padding: "6px 6px", color: "#1e1b4b" }}
                            >
                              GRAND TOTAL ({branchList.length} Branches)
                            </td>
                            <td
                              style={{
                                padding: "6px 6px",
                                textAlign: "center",
                              }}
                            >
                              {formatCount(parsedData.totals.customer_count)}
                            </td>
                            <td
                              style={{
                                padding: "6px 6px",
                                textAlign: "right",
                                color: "#4f46e5",
                              }}
                            >
                              {formatINR(parsedData.totals.sale_volume)}
                            </td>
                            <td
                              style={{
                                padding: "6px 6px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatINR(parsedData.totals.collection)}
                            </td>
                            <td
                              style={{
                                padding: "6px 6px",
                                textAlign: "right",
                                color: "#dc2626",
                              }}
                            >
                              {formatINR(parsedData.totals.pending_payment)}
                            </td>
                            <td
                              style={{
                                padding: "6px 6px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.new_payment)}
                            </td>
                            <td
                              style={{
                                padding: "6px 6px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.re_payment)}
                            </td>
                            <td
                              style={{
                                padding: "6px 6px",
                                textAlign: "right",
                                color: "#7c3aed",
                              }}
                            >
                              {formatINR(parsedData.totals.total_collection)}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>,
              );
            });

            // -----------------------------------------------------------------
            // SECTION 3: Branch Breakdown — Date-Wise (Horizontal Dates)
            // -----------------------------------------------------------------
            const branchDateBlocks = chunkArray(matrixDatesForBranches, 7);
            const branchDateRowChunks = chunkArray(branchList, 36);
            branchDateBlocks.forEach((dBlock, dBlockIdx) => {
              const dRangeLabel =
                dBlock.length > 0
                  ? `${dBlock[0].shortDate || dBlock[0].displayDate}${
                      dBlock.length > 1
                        ? ` to ${dBlock[dBlock.length - 1].shortDate || dBlock[dBlock.length - 1].displayDate}`
                        : ""
                    }`
                  : "";

              branchDateRowChunks.forEach((bChunk, bChunkIdx) => {
                const isLastRowChunk =
                  bChunkIdx === branchDateRowChunks.length - 1;
                pdfPages.push(
                  <div
                    key={`pdf-branch-dw-${dBlockIdx}-${bChunkIdx}`}
                    className="accounts_pdf_page"
                    style={PDF_PAGE_STYLE}
                  >
                    <div>
                      {renderPdfSectionHeader(
                        `BRANCH BREAKDOWN — ${isMonthWise ? "MONTH-WISE" : "DATE-WISE"} (${activeMetricConfig.label.toUpperCase()})${
                          branchDateBlocks.length > 1
                            ? ` • Group ${dBlockIdx + 1}/${branchDateBlocks.length}`
                            : ""
                        }`,
                        `Horizontal ${isMonthWise ? "Month" : "Date"} Breakdown (${dRangeLabel})`,
                        "#4f46e5",
                      )}

                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: 8.5,
                          tableLayout: "fixed",
                        }}
                      >
                        <thead>
                          <tr
                            style={{ background: "#4338ca", color: "#ffffff" }}
                          >
                            <th
                              style={{
                                padding: "5px 5px",
                                textAlign: "left",
                                width: "112px",
                              }}
                            >
                              Branch
                            </th>
                            <th
                              style={{
                                padding: "5px 4px",
                                textAlign: "center",
                                width: "60px",
                              }}
                            >
                              Region
                            </th>
                            {dBlock.map((d) => (
                              <th
                                key={`pdf-bh-${d.key}`}
                                style={{
                                  padding: "4px 4px",
                                  textAlign: "right",
                                  width: "66px",
                                  lineHeight: 1.2,
                                }}
                              >
                                <div>{d.shortDate || d.displayDate}</div>
                                <div
                                  style={{
                                    fontSize: 7.5,
                                    fontWeight: 500,
                                    opacity: 0.85,
                                  }}
                                >
                                  {d.weekday}
                                </div>
                              </th>
                            ))}
                            <th
                              style={{
                                padding: "5px 5px",
                                textAlign: "right",
                                width: "84px",
                              }}
                            >
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {bChunk.map((b, idx) => (
                            <tr
                              key={`pdf-bdw-${b.id || idx}`}
                              style={{
                                background:
                                  idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                                borderBottom: "1px solid #e2e8f0",
                              }}
                            >
                              <td
                                style={{
                                  padding: "4.5px 5px",
                                  fontWeight: 700,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {b.name}
                              </td>
                              <td
                                style={{
                                  padding: "4.5px 4px",
                                  textAlign: "center",
                                  color: "#475569",
                                }}
                              >
                                {b.region_name}
                              </td>
                              {dBlock.map((d) => {
                                const val =
                                  b.dailyMap?.[d.key]?.[matrixMetric] || 0;
                                return (
                                  <td
                                    key={`pdf-bc-${b.id}-${d.key}`}
                                    style={{
                                      padding: "4.5px 4px",
                                      textAlign: "right",
                                      color:
                                        val > 0
                                          ? activeMetricConfig.color
                                          : "#94a3b8",
                                      fontWeight: val > 0 ? 700 : 400,
                                    }}
                                  >
                                    {val > 0 ? formatINR(val) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "4.5px 5px",
                                  textAlign: "right",
                                  fontWeight: 800,
                                  color: activeMetricConfig.color,
                                }}
                              >
                                {formatINR(b[matrixMetric] || 0)}
                              </td>
                            </tr>
                          ))}

                          {isLastRowChunk && (
                            <tr
                              style={{
                                background: "#f5f3ff",
                                borderTop: "2px solid #4f46e5",
                                fontWeight: 800,
                              }}
                            >
                              <td
                                colSpan={2}
                                style={{
                                  padding: "5.5px 5px",
                                  color: "#1e1b4b",
                                }}
                              >
                                GRAND TOTAL
                              </td>
                              {dBlock.map((d) => {
                                const sumVal = branchList.reduce(
                                  (s, br) =>
                                    s +
                                    (br.dailyMap?.[d.key]?.[matrixMetric] || 0),
                                  0,
                                );
                                return (
                                  <td
                                    key={`pdf-bs-${d.key}`}
                                    style={{
                                      padding: "5.5px 4px",
                                      textAlign: "right",
                                      color:
                                        sumVal > 0
                                          ? activeMetricConfig.color
                                          : "#94a3b8",
                                    }}
                                  >
                                    {sumVal > 0 ? formatINR(sumVal) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "5.5px 5px",
                                  textAlign: "right",
                                  color: activeMetricConfig.color,
                                }}
                              >
                                {formatINR(
                                  branchList.reduce(
                                    (s, br) => s + (br[matrixMetric] || 0),
                                    0,
                                  ),
                                )}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>,
                );
              });
            });

            // -----------------------------------------------------------------
            // SECTION 4: User Performance Ledger — Summary (38 rows/page)
            // -----------------------------------------------------------------
            const usersList = parsedData.allUsers || [];
            const userSummaryChunks = chunkArray(usersList, 38);
            userSummaryChunks.forEach((chunk, chunkIdx) => {
              const isLastUserSummary =
                chunkIdx === userSummaryChunks.length - 1;
              pdfPages.push(
                <div
                  key={`pdf-users-sum-${chunkIdx}`}
                  className="accounts_pdf_page"
                  style={PDF_PAGE_STYLE}
                >
                  <div>
                    {renderPdfSectionHeader(
                      `USER PERFORMANCE LEDGER — SUMMARY ${
                        userSummaryChunks.length > 1
                          ? `(${chunkIdx + 1}/${userSummaryChunks.length})`
                          : ""
                      }`,
                      `${usersList.length} Users Consolidated Totals`,
                      "#0f172a",
                    )}
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 9,
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#0f172a", color: "#ffffff" }}>
                          <th style={{ padding: "6px 5px", textAlign: "left" }}>
                            ID
                          </th>
                          <th style={{ padding: "6px 5px", textAlign: "left" }}>
                            Name
                          </th>
                          <th style={{ padding: "6px 5px", textAlign: "left" }}>
                            Branch
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            Sale Vol.
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            Collection
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            Pending
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            New Pay
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            Re-Pay
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            Total Coll.
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {chunk.map((u, idx) => (
                          <tr
                            key={u.id || idx}
                            style={{
                              background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                              borderBottom: "1px solid #e2e8f0",
                            }}
                          >
                            <td
                              style={{
                                padding: "4px 5px",
                                fontWeight: 700,
                                color: "#4f46e5",
                              }}
                            >
                              {u.view_user_id}
                            </td>
                            <td style={{ padding: "4px 5px", fontWeight: 600 }}>
                              {u.user_name}
                            </td>
                            <td
                              style={{ padding: "4px 5px", color: "#475569" }}
                            >
                              {u.branch_name}
                            </td>
                            <td
                              style={{
                                padding: "4px 5px",
                                textAlign: "right",
                                color: "#4f46e5",
                                fontWeight: 700,
                              }}
                            >
                              {formatINR(u.sale_volume)}
                            </td>
                            <td
                              style={{
                                padding: "4px 5px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatINR(u.collection)}
                            </td>
                            <td
                              style={{
                                padding: "4px 5px",
                                textAlign: "right",
                                color: "#dc2626",
                              }}
                            >
                              {formatINR(u.pending_payment)}
                            </td>
                            <td
                              style={{ padding: "4px 5px", textAlign: "right" }}
                            >
                              {formatINR(u.new_payment)}
                            </td>
                            <td
                              style={{ padding: "4px 5px", textAlign: "right" }}
                            >
                              {formatINR(u.re_payment)}
                            </td>
                            <td
                              style={{
                                padding: "4px 5px",
                                textAlign: "right",
                                color: "#7c3aed",
                                fontWeight: 700,
                              }}
                            >
                              {formatINR(u.total_collection)}
                            </td>
                          </tr>
                        ))}

                        {isLastUserSummary && (
                          <tr
                            style={{
                              background: "#f5f3ff",
                              borderTop: "2px solid #4f46e5",
                              fontWeight: 800,
                            }}
                          >
                            <td
                              colSpan={3}
                              style={{ padding: "5.5px 5px", color: "#1e1b4b" }}
                            >
                              GRAND TOTAL ({usersList.length} Users)
                            </td>
                            <td
                              style={{
                                padding: "5.5px 5px",
                                textAlign: "right",
                                color: "#4f46e5",
                              }}
                            >
                              {formatINR(parsedData.totals.sale_volume)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 5px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatINR(parsedData.totals.collection)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 5px",
                                textAlign: "right",
                                color: "#dc2626",
                              }}
                            >
                              {formatINR(parsedData.totals.pending_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 5px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.new_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 5px",
                                textAlign: "right",
                              }}
                            >
                              {formatINR(parsedData.totals.re_payment)}
                            </td>
                            <td
                              style={{
                                padding: "5.5px 5px",
                                textAlign: "right",
                                color: "#7c3aed",
                              }}
                            >
                              {formatINR(parsedData.totals.total_collection)}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>,
              );
            });

            // -----------------------------------------------------------------
            // SECTION 5: User Ledger — Date-Wise (Horizontal Dates, 38 rows/page)
            // -----------------------------------------------------------------
            const userDateBlocks = chunkArray(matrixDatesForCounsellors, 6);
            const userDateRowChunks = chunkArray(usersList, 38);
            userDateBlocks.forEach((dBlock, dBlockIdx) => {
              const dRangeLabel =
                dBlock.length > 0
                  ? `${dBlock[0].shortDate || dBlock[0].displayDate}${
                      dBlock.length > 1
                        ? ` to ${dBlock[dBlock.length - 1].shortDate || dBlock[dBlock.length - 1].displayDate}`
                        : ""
                    }`
                  : "";

              userDateRowChunks.forEach((uChunk, uChunkIdx) => {
                const isLastUserDateChunk =
                  uChunkIdx === userDateRowChunks.length - 1;
                pdfPages.push(
                  <div
                    key={`pdf-users-dw-${dBlockIdx}-${uChunkIdx}`}
                    className="accounts_pdf_page"
                    style={PDF_PAGE_STYLE}
                  >
                    <div>
                      {renderPdfSectionHeader(
                        `USER LEDGER — ${isMonthWise ? "MONTH-WISE" : "DATE-WISE"} (${activeMetricConfig.label.toUpperCase()})${
                          userDateBlocks.length > 1
                            ? ` • Group ${dBlockIdx + 1}/${userDateBlocks.length}`
                            : ""
                        }${
                          userDateRowChunks.length > 1
                            ? ` (${uChunkIdx + 1}/${userDateRowChunks.length})`
                            : ""
                        }`,
                        `Horizontal ${isMonthWise ? "Month" : "Date"} Breakdown (${dRangeLabel})`,
                        "#0f172a",
                      )}

                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: 8.5,
                          tableLayout: "fixed",
                        }}
                      >
                        <thead>
                          <tr
                            style={{ background: "#0f172a", color: "#ffffff" }}
                          >
                            <th
                              style={{
                                padding: "5px 4px",
                                textAlign: "left",
                                width: "58px",
                              }}
                            >
                              ID
                            </th>
                            <th
                              style={{
                                padding: "5px 4px",
                                textAlign: "left",
                                width: "108px",
                              }}
                            >
                              User Name
                            </th>
                            <th
                              style={{
                                padding: "5px 4px",
                                textAlign: "left",
                                width: "76px",
                              }}
                            >
                              Branch
                            </th>
                            {dBlock.map((d) => (
                              <th
                                key={`pdf-uh-${d.key}`}
                                style={{
                                  padding: "4px 3px",
                                  textAlign: "right",
                                  width: "68px",
                                  lineHeight: 1.2,
                                }}
                              >
                                <div>{d.shortDate || d.displayDate}</div>
                                <div
                                  style={{
                                    fontSize: 7.5,
                                    fontWeight: 500,
                                    opacity: 0.85,
                                  }}
                                >
                                  {d.weekday}
                                </div>
                              </th>
                            ))}
                            <th
                              style={{
                                padding: "5px 4px",
                                textAlign: "right",
                                width: "78px",
                              }}
                            >
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {uChunk.map((u, idx) => (
                            <tr
                              key={`pdf-udw-${u.id || idx}`}
                              style={{
                                background:
                                  idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                                borderBottom: "1px solid #e2e8f0",
                              }}
                            >
                              <td
                                style={{
                                  padding: "4px 4px",
                                  fontWeight: 700,
                                  color: "#4f46e5",
                                }}
                              >
                                {u.view_user_id}
                              </td>
                              <td
                                style={{
                                  padding: "4px 4px",
                                  fontWeight: 600,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {u.user_name}
                              </td>
                              <td
                                style={{
                                  padding: "4px 4px",
                                  color: "#475569",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {u.branch_name}
                              </td>
                              {dBlock.map((d) => {
                                const val =
                                  u.dailyMap?.[d.key]?.[matrixMetric] || 0;
                                return (
                                  <td
                                    key={`pdf-uc-${u.id}-${d.key}`}
                                    style={{
                                      padding: "4px 3px",
                                      textAlign: "right",
                                      color:
                                        val > 0
                                          ? activeMetricConfig.color
                                          : "#94a3b8",
                                      fontWeight: val > 0 ? 700 : 400,
                                    }}
                                  >
                                    {val > 0 ? formatINR(val) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "4px 4px",
                                  textAlign: "right",
                                  fontWeight: 800,
                                  color: activeMetricConfig.color,
                                }}
                              >
                                {formatINR(u[matrixMetric] || 0)}
                              </td>
                            </tr>
                          ))}

                          {isLastUserDateChunk && (
                            <tr
                              style={{
                                background: "#f5f3ff",
                                borderTop: "2px solid #4f46e5",
                                fontWeight: 800,
                              }}
                            >
                              <td
                                colSpan={3}
                                style={{
                                  padding: "5px 4px",
                                  color: "#1e1b4b",
                                }}
                              >
                                GRAND TOTAL
                              </td>
                              {dBlock.map((d) => {
                                const sumVal = usersList.reduce(
                                  (s, usr) =>
                                    s +
                                    (usr.dailyMap?.[d.key]?.[matrixMetric] ||
                                      0),
                                  0,
                                );
                                return (
                                  <td
                                    key={`pdf-us-${d.key}`}
                                    style={{
                                      padding: "5px 3px",
                                      textAlign: "right",
                                      color:
                                        sumVal > 0
                                          ? activeMetricConfig.color
                                          : "#94a3b8",
                                    }}
                                  >
                                    {sumVal > 0 ? formatINR(sumVal) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "5px 4px",
                                  textAlign: "right",
                                  color: activeMetricConfig.color,
                                }}
                              >
                                {formatINR(
                                  usersList.reduce(
                                    (s, usr) => s + (usr[matrixMetric] || 0),
                                    0,
                                  ),
                                )}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>,
                );
              });
            });

            const totalPdfPages = pdfPages.length;
            return (
              <div ref={pdfTemplateRef}>
                {pdfPages.map((pageEl, pIdx) =>
                  React.cloneElement(pageEl, {
                    children: (
                      <>
                        {pageEl.props.children}
                        <div
                          style={{
                            borderTop: "1px solid #e2e8f0",
                            paddingTop: 6,
                            fontSize: 9,
                            color: "#94a3b8",
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <span>ACTE CRM Accounts Detailed Report</span>
                          <span>
                            Page {pIdx + 1} of {totalPdfPages}
                          </span>
                        </div>
                      </>
                    ),
                  }),
                )}
              </div>
            );
          })()}
      </div>
    </div>
  );
}
