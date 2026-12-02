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
  FiUsers,
  FiFileText,
  FiBarChart2,
  FiChevronRight,
  FiChevronDown,
  FiTable,
} from "react-icons/fi";
import {
  HiOutlineAcademicCap,
  HiOutlineBuildingOffice2,
  HiOutlineSparkles,
} from "react-icons/hi2";
import { TbTargetArrow } from "react-icons/tb";
import CommonMuiCustomDatePicker from "../Common/CommonMuiCustomDatePicker";
import CommonSelectField from "../Common/CommonSelectField";
import CommonMultiSelectField from "../Common/CommonMultiSelectField";
import CommonTable from "../Common/CommonTable";
import { CommonMessage } from "../Common/CommonMessage";
import { getCurrentandPreviousweekDate } from "../Common/Validation";
import {
  getAdmissionsDetailsReportsCounts,
  getBranches,
  getUsersByTheirRole,
} from "../ApiService/action";
import moment from "moment";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./styles.css";

const formatCount = (val) => {
  const num = Math.round(Number(val) || 0);
  return num.toLocaleString("en-IN");
};

const EMPTY_MATRIX_CELL = <span style={{ color: "#cbd5e1" }}>–</span>;

const SOURCE_FIELDS = [
  { key: "direct", label: "Direct", color: "#059669" },
  { key: "website", label: "Website", color: "#0284c7" },
  { key: "reference", label: "Reference", color: "#7c3aed" },
  { key: "smo", label: "SMO", color: "#db2777" },
  { key: "call", label: "Call", color: "#ea580c" },
  { key: "live_chat", label: "Live Chat", color: "#4f46e5" },
];

const SUB_SOURCE_FIELDS = [
  { key: "branch", label: "Branch" },
  { key: "instant_form", label: "Instant Form" },
  { key: "call_sub", label: "Call Sub", altKey: "reference" },
  { key: "whatsapp_smo", label: "WhatsApp SMO" },
  { key: "enquiry_form", label: "Enquiry Form" },
  { key: "ivr", label: "IVR" },
  { key: "whatsapp_website", label: "WhatsApp Web" },
  { key: "google_ads", label: "Google Ads" },
];

const getSubSourceVal = (subSourcesObj, field) => {
  if (!subSourcesObj) return 0;
  if (subSourcesObj[field.key] !== undefined) {
    return Number(subSourcesObj[field.key] || 0);
  }
  if (field.altKey && subSourcesObj[field.altKey] !== undefined) {
    return Number(subSourcesObj[field.altKey] || 0);
  }
  return 0;
};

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

/**
 * Dedicated Skeleton Loader for Admissions Detailed Report
 */
function AdmissionDetailsSkeleton() {
  return (
    <div className="presales_skeleton_wrapper">
      <Row gutter={[16, 16]}>
        {[1, 2, 3, 4].map((k) => (
          <Col xs={24} sm={12} md={12} lg={6} key={k}>
            <div className="presales_stat_card">
              <Skeleton active paragraph={{ rows: 2 }} />
            </div>
          </Col>
        ))}
      </Row>
      <div className="accounts_details_ledger_card" style={{ marginTop: 18 }}>
        <div style={{ padding: 20 }}>
          <Skeleton active paragraph={{ rows: 10 }} />
        </div>
      </div>
    </div>
  );
}

/**
 * Shared render helper for clean plain region text matching AccountsDetailsReport
 */
const renderRegionTag = (regionName) => (
  <p style={{ margin: 0 }}>{regionName}</p>
);

/**
 * Shared expand/collapse icon button matching AccountsDetailsReport
 */
const renderExpandIcon = ({
  expanded,
  onExpand,
  record,
  hasChildren = true,
}) =>
  hasChildren ? (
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
      {expanded ? <FiChevronDown size={13} /> : <FiChevronRight size={13} />}
    </button>
  ) : null;

/**
 * Shared Date-Wise nested table columns for expanded Branch/User panels
 */
const getEntityDailyColumns = () => [
  {
    title: "Date",
    dataIndex: "displayDate",
    key: "displayDate",
    width: 150,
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
    title: "Admissions",
    dataIndex: "admissions",
    key: "admissions",
    align: "right",
    width: 140,
    sorter: (a, b) => (a.admissions || 0) - (b.admissions || 0),
    render: (val) => (
      <span
        style={{
          fontWeight: 700,
          color: val > 0 ? "#4f46e5" : "#94a3b8",
        }}
      >
        {formatCount(val)}
      </span>
    ),
  },
];

/**
 * Expanded row inside Branch Breakdown (Summary view) -> Date-Wise Data | Users
 */
function BranchExpandedPanel({ branch }) {
  const [innerTab, setInnerTab] = useState("daily");

  const dailyData = useMemo(() => {
    const list = branch?.dailyHistory || [];
    const active = list.filter((d) => (d.admissions || 0) > 0);
    return active.length > 0 ? active : list;
  }, [branch?.dailyHistory]);

  const usersData = branch?.usersList || [];
  const branchTotal = branch?.admissions || 0;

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
            <span>Date-Wise Data ({dailyData.length})</span>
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
          rowKey="date"
          size="small"
          checkBox="false"
          sticky={false}
          tableLayout="auto"
          dataSource={dailyData}
          columns={getEntityDailyColumns()}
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
          rowKey="id"
          size="small"
          checkBox="false"
          sticky={false}
          tableLayout="auto"
          dataSource={usersData}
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
              title: "Admissions",
              dataIndex: "admissions",
              key: "admissions",
              align: "right",
              sorter: (a, b) => a.admissions - b.admissions,
              render: (val) => (
                <span
                  style={{
                    fontWeight: 700,
                    color: val > 0 ? "#4f46e5" : "#94a3b8",
                  }}
                >
                  {formatCount(val)}
                </span>
              ),
            },
            {
              title: "Branch Share %",
              dataIndex: "admissions",
              key: "share_pct",
              align: "right",
              render: (val) => {
                const pct =
                  branchTotal > 0
                    ? ((val / branchTotal) * 100).toFixed(1)
                    : "0.0";
                return (
                  <span style={{ fontWeight: 600, color: "#475569" }}>
                    {pct}%
                  </span>
                );
              },
            },
          ]}
        />
      )}
    </div>
  );
}

/**
 * Expanded row inside User Ledger (Summary view) -> Day-by-Day Admissions
 */
function UserExpandedPanel({ user }) {
  const dailyData = useMemo(() => {
    const list = user?.dailyHistory || [];
    const active = list.filter((d) => (d.admissions || 0) > 0);
    return active.length > 0 ? active : list;
  }, [user?.dailyHistory]);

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
          Date-Wise Activity —{" "}
          <span style={{ color: "#4f46e5", fontFamily: "monospace" }}>
            {user?.view_user_id}
          </span>{" "}
          {user?.user_name} ({user?.branch_name})
        </div>

        <span style={{ fontSize: "11.5px", fontWeight: 600, color: "#64748b" }}>
          {dailyData.length} Days
        </span>
      </div>

      <CommonTable
        className="accounts_details_table accounts_nested_table"
        rowKey="date"
        size="small"
        checkBox="false"
        sticky={false}
        tableLayout="auto"
        dataSource={dailyData}
        columns={getEntityDailyColumns()}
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

/**
 * Portal-rendered floating hover card for Date-Wise Horizontal Matrix cells
 */
const MatrixHoverTooltip = forwardRef(function MatrixHoverTooltip(_, ref) {
  const [tip, setTip] = useState(null);

  useImperativeHandle(
    ref,
    () => ({
      show(payload, anchorEl) {
        if (!anchorEl || !payload) return;
        const rect = anchorEl.getBoundingClientRect();
        const cardWidth = 248;
        const estimatedHeight = payload.entityType === "branch" ? 190 : 156;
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

  const {
    count,
    displayDate,
    weekday,
    entityType,
    entityName,
    entityBadge,
    subLabel,
    rangeTotal,
    topUsers,
  } = tip;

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

            {entityType === "branch" && subLabel && (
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
                {subLabel}
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: "10.5px",
              color: "#64748b",
              marginTop: 2,
              fontWeight: 500,
            }}
          >
            {displayDate} · {weekday}
          </div>
        </div>

        <div style={{ padding: "8px 12px 10px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "12px",
              padding: "3px 0",
            }}
          >
            <span style={{ color: "#475569", fontWeight: 500 }}>
              Day Admissions
            </span>
            <span
              style={{
                fontWeight: 800,
                color: count > 0 ? "#059669" : "#94a3b8",
                fontSize: "13px",
              }}
            >
              {formatCount(count)}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "11px",
              padding: "3px 0 5px",
              borderBottom:
                Array.isArray(topUsers) && topUsers.length > 0
                  ? "1px dashed #e2e8f0"
                  : "none",
            }}
          >
            <span style={{ color: "#64748b" }}>Period Total</span>
            <span style={{ fontWeight: 700, color: "#0f172a" }}>
              {formatCount(rangeTotal)}
            </span>
          </div>

          {Array.isArray(topUsers) && topUsers.length > 0 && (
            <div style={{ marginTop: 6 }}>
              <div
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#64748b",
                  textTransform: "uppercase",
                  marginBottom: 4,
                }}
              >
                Top Contributors
              </div>
              {topUsers.slice(0, 3).map((tu) => (
                <div
                  key={tu.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "11px",
                    padding: "1.5px 0",
                  }}
                >
                  <span style={{ color: "#334155", fontWeight: 500 }}>
                    {tu.user_name}
                  </span>
                  <span style={{ fontWeight: 700, color: "#059669" }}>
                    {formatCount(tu.count)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: tip.arrowLeft - 6,
          ...(tip.placeBelow
            ? {
                top: -5,
                borderLeft: "6px solid transparent",
                borderRight: "6px solid transparent",
                borderBottom: "6px solid #f8fafc",
              }
            : {
                bottom: -5,
                borderLeft: "6px solid transparent",
                borderRight: "6px solid transparent",
                borderTop: "6px solid #ffffff",
              }),
          width: 0,
          height: 0,
        }}
      />
    </div>,
    document.body,
  );
});

export default function AdmissionDetailsReport({
  onBack,
  onSwitchTab,
  summaryStartAndEndDate = [],
  roleIds,
  initialModeOfTraining = null,
  initialRegionId = null,
  initialBranchId = null,
  initialSelectedUsers = [],
}) {
  const downlineUsers = useSelector((state) => state.downlineusers) || [];
  const regionOptions = useSelector((state) => state.globalregionslist) || [];
  const roleRegionConfig = useMemo(() => getRoleBasedRegionConfig(), []);

  const [selectedDates, setSelectedDates] = useState(
    summaryStartAndEndDate && summaryStartAndEndDate.length === 2
      ? summaryStartAndEndDate
      : getCurrentandPreviousweekDate(),
  );
  const [selectedModeOfTraining, setSelectedModeOfTraining] = useState(
    initialModeOfTraining || null,
  );
  const [selectedRegionId, setSelectedRegionId] = useState(
    roleRegionConfig.disabled ? roleRegionConfig.regionId : initialRegionId,
  );
  const [isRegionDisabled] = useState(roleRegionConfig.disabled);
  const [selectedBranchId, setSelectedBranchId] = useState(
    initialBranchId || null,
  );
  const [filterBranchOptions, setFilterBranchOptions] = useState([]);
  const [counselorUsers, setCounselorUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(
    Array.isArray(initialSelectedUsers) ? initialSelectedUsers : [],
  );

  const selectedUserIdRef = useRef(selectedUserId);
  const prevSelectedUserIdRef = useRef(JSON.stringify(selectedUserId));
  const pdfTemplateRef = useRef(null);
  const matrixTooltipRef = useRef(null);

  const [isViewPending, startViewTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSubTab, setActiveSubTab] = useState("daily"); // "daily" | "branches" | "users"
  const [uiSubTab, setUiSubTab] = useState("daily");
  const [branchViewMode, setBranchViewMode] = useState("grouped"); // "grouped" | "datewise"
  const [uiBranchViewMode, setUiBranchViewMode] = useState("grouped");
  const [userViewMode, setUserViewMode] = useState("grouped"); // "grouped" | "datewise"
  const [uiUserViewMode, setUiUserViewMode] = useState("grouped");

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
        if (nextMode === uiUserViewMode && nextMode === userViewMode) return;
        setUiUserViewMode(nextMode);
        startViewTransition(() => {
          setUserViewMode(nextMode);
        });
      }
    },
    [uiBranchViewMode, branchViewMode, uiUserViewMode, userViewMode],
  );

  const [dailyPagination, setDailyPagination] = useState({
    page: 1,
    limit: 15,
  });
  const [branchPagination, setBranchPagination] = useState({
    page: 1,
    limit: 15,
  });
  const [userPagination, setUserPagination] = useState({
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
    setUserPagination((p) => (p.page === 1 ? p : { ...p, page: 1 }));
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
      const downlines = downlineUsers.filter((downline) =>
        sale_users.some((user) => user.user_id === downline.user_id),
      );
      const activeList = downlines.length > 0 ? downlines : sale_users;
      setCounselorUsers(activeList);
    } catch (err) {
      console.error("get admissions users error", err);
      setCounselorUsers([]);
    }
  };

  const fetchDetailsData = async (overrides = {}) => {
    const startDate =
      overrides.startDate !== undefined
        ? overrides.startDate
        : selectedDates?.[0];
    const endDate =
      overrides.endDate !== undefined ? overrides.endDate : selectedDates?.[1];
    const modeOfClass =
      overrides.modeOfTraining !== undefined
        ? overrides.modeOfTraining
        : selectedModeOfTraining;
    const regionId =
      overrides.regionId !== undefined ? overrides.regionId : selectedRegionId;
    const branchId =
      overrides.branchId !== undefined ? overrides.branchId : selectedBranchId;
    const users =
      overrides.user_ids !== undefined
        ? overrides.user_ids
        : selectedUserIdRef.current || [];

    setIsLoading(true);
    const payload = {
      start_date: startDate
        ? moment(startDate).format("YYYY-MM-DD")
        : undefined,
      end_date: endDate ? moment(endDate).format("YYYY-MM-DD") : undefined,
      ...(modeOfClass && { mode_of_class: modeOfClass }),
      ...(regionId && { region: regionId }),
      ...(branchId && { branch: branchId }),
      user_ids: Array.isArray(users) && users.length >= 1 ? users : [],
    };

    try {
      const response = await getAdmissionsDetailsReportsCounts(payload);
      const list =
        response?.data?.data?.date_wise_reports ||
        response?.data?.date_wise_reports ||
        [];
      setRawDateWiseReports(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error("getAdmissionsDetailsReportsCounts error:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.details ||
        "Failed to fetch admissions details report";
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
      modeOfTraining: initialModeOfTraining || null,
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
    setSelectedDates(defaultDates);
    const roleConfig = getRoleBasedRegionConfig();
    setSelectedRegionId(roleConfig.regionId);
    setSelectedBranchId(null);
    setSelectedModeOfTraining(null);
    setSearchQuery("");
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
      startDate: defaultDates[0],
      endDate: defaultDates[1],
      modeOfTraining: null,
      regionId: roleConfig.regionId,
      branchId: null,
      user_ids: [],
    });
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

  // ---------------------------------------------------------------------------
  // Parse API date_wise_reports with Region/Branch/User awareness
  // ---------------------------------------------------------------------------
  const parsedData = useMemo(() => {
    const dailySummary = [];
    const branchesMap = {};
    const usersMap = {};

    let grandAdmissions = 0;
    let grandOnlineMode = 0;
    let grandClassroomMode = 0;
    let grandAllLeads = 0;

    const grandSources = {
      direct: 0,
      website: 0,
      reference: 0,
      smo: 0,
      call: 0,
      live_chat: 0,
    };
    const grandSubSources = {
      branch: 0,
      instant_form: 0,
      call_sub: 0,
      whatsapp_smo: 0,
      enquiry_form: 0,
      ivr: 0,
      whatsapp_website: 0,
      google_ads: 0,
    };

    const hasUserFilter =
      Array.isArray(selectedUserId) && selectedUserId.length > 0;
    const hasRegionFilter = Boolean(selectedRegionId);
    const hasBranchFilter = Boolean(selectedBranchId);

    (rawDateWiseReports || []).forEach((day, dayIdx) => {
      const dateStr = day?.date || `Day-${dayIdx + 1}`;
      const mDate = moment(dateStr, "YYYY-MM-DD", true);
      const displayDate = mDate.isValid()
        ? mDate.format("DD MMM YYYY")
        : dateStr;
      const weekday = mDate.isValid() ? mDate.format("ddd") : "";

      const rawRegions = Array.isArray(day?.region_branches_usersCounts)
        ? day.region_branches_usersCounts
        : [];

      let dayRegionSum = 0;
      const dayRegionsList = [];
      const dayBranchesList = [];
      const dayUsersList = [];

      rawRegions.forEach((reg) => {
        if (!matchesRegion(reg, selectedRegionId)) return;
        const regName = reg.region || "Other";
        const regId = reg.region_id ?? regName;

        let regBranchSum = 0;
        const regBranchesForDay = [];

        (reg.branches || []).forEach((br) => {
          if (!matchesBranch(br, selectedBranchId)) return;
          const bId = br.branch_id ?? br.branch_name;
          const bKey = String(bId);
          const bName = br.branch_name || "Unknown Branch";

          let brUserSum = 0;
          const filteredUsersForBranchDay = [];

          (br.users || []).forEach((u) => {
            const uId = String(u.user_id || u.view_user_id || "");
            if (
              hasUserFilter &&
              !selectedUserId.includes(u.user_id) &&
              !selectedUserId.includes(uId)
            ) {
              return;
            }
            const uCount = Math.round(Number(u.customer_count || 0));
            brUserSum += uCount;

            filteredUsersForBranchDay.push({
              id: uId || u.user_name,
              view_user_id: u.view_user_id || uId,
              user_name: u.user_name || "Unknown User",
              branch_name: bName,
              region_name: regName,
              count: uCount,
            });

            if (!usersMap[uId]) {
              usersMap[uId] = {
                key: uId || u.user_name,
                id: uId || u.user_name,
                view_user_id: u.view_user_id || uId,
                user_name: u.user_name || "Unknown User",
                branch_id: bId,
                branch_name: bName,
                region_id: regId,
                region_name: regName,
                admissions: 0,
                dailyMap: {},
                dailyHistory: [],
              };
            }

            usersMap[uId].admissions += uCount;

            if (!usersMap[uId].dailyMap[dateStr]) {
              usersMap[uId].dailyMap[dateStr] = {
                date: dateStr,
                displayDate,
                weekday,
                admissions: 0,
              };
            }
            usersMap[uId].dailyMap[dateStr].admissions += uCount;

            dayUsersList.push({
              id: `${dateStr}-${uId}`,
              view_user_id: u.view_user_id || uId,
              user_name: u.user_name || "Unknown User",
              branch_name: bName,
              region_name: regName,
              admissions: uCount,
            });
          });

          const brRaw = Math.round(Number(br.total_count || 0));
          const brCount = hasUserFilter
            ? brUserSum
            : brRaw > 0
              ? brRaw
              : brUserSum;
          regBranchSum += brCount;

          if (!branchesMap[bKey]) {
            branchesMap[bKey] = {
              key: bKey,
              id: bId,
              name: bName,
              region_id: regId,
              region_name: regName,
              admissions: 0,
              dailyMap: {},
              usersMap: {},
            };
          }

          branchesMap[bKey].admissions += brCount;

          if (!branchesMap[bKey].dailyMap[dateStr]) {
            branchesMap[bKey].dailyMap[dateStr] = {
              date: dateStr,
              displayDate,
              weekday,
              admissions: 0,
              topUsers: [],
            };
          }
          branchesMap[bKey].dailyMap[dateStr].admissions += brCount;

          filteredUsersForBranchDay.forEach((fu) => {
            const existingDayUser = branchesMap[bKey].dailyMap[
              dateStr
            ].topUsers.find((tu) => tu.id === fu.id);
            if (existingDayUser) {
              existingDayUser.count += fu.count;
            } else if (fu.count > 0) {
              branchesMap[bKey].dailyMap[dateStr].topUsers.push({ ...fu });
            }

            if (!branchesMap[bKey].usersMap[fu.id]) {
              branchesMap[bKey].usersMap[fu.id] = {
                id: fu.id,
                view_user_id: fu.view_user_id,
                user_name: fu.user_name,
                admissions: 0,
              };
            }
            branchesMap[bKey].usersMap[fu.id].admissions += fu.count;
          });

          branchesMap[bKey].dailyMap[dateStr].topUsers.sort(
            (a, b) => b.count - a.count,
          );

          dayBranchesList.push({
            id: bKey,
            name: bName,
            region_name: regName,
            admissions: brCount,
            userCount: filteredUsersForBranchDay.length,
          });

          regBranchesForDay.push({
            branch_id: bId,
            branch_name: bName,
            admissions: brCount,
            users: filteredUsersForBranchDay.filter((fu) => fu.count > 0),
          });
        });

        const regRaw = Math.round(Number(reg.total_count || 0));
        const regCount =
          hasBranchFilter || hasUserFilter
            ? regBranchSum
            : regRaw > 0
              ? regRaw
              : regBranchSum;
        dayRegionSum += regCount;

        dayRegionsList.push({
          region_id: regId,
          region: regName,
          admissions: regCount,
          branches: regBranchesForDay,
        });
      });

      const rawAdmTotal = Math.round(Number(day?.admission?.total_count || 0));
      const dayAdmissions =
        hasRegionFilter || hasBranchFilter || hasUserFilter
          ? dayRegionSum
          : dayRegionSum > 0
            ? dayRegionSum
            : rawAdmTotal;

      const dayOnline = Math.round(Number(day?.admission?.online_mode || 0));
      const dayClassroom = Math.round(
        Number(day?.admission?.classroom_mode || 0),
      );
      const dayLeads = Math.round(Number(day?.leadsCount?.all_leads || 0));

      const daySources = {};
      SOURCE_FIELDS.forEach((sf) => {
        const val = Math.round(Number(day?.sources?.[sf.key] || 0));
        daySources[sf.key] = val;
        grandSources[sf.key] += val;
      });

      const daySubSources = {};
      SUB_SOURCE_FIELDS.forEach((ssf) => {
        const val = Math.round(getSubSourceVal(day?.sub_sources, ssf));
        daySubSources[ssf.key] = val;
        grandSubSources[ssf.key] += val;
      });

      grandAdmissions += dayAdmissions;
      grandOnlineMode += dayOnline;
      grandClassroomMode += dayClassroom;
      grandAllLeads += dayLeads;

      const convPct =
        dayLeads > 0 ? ((dayAdmissions / dayLeads) * 100).toFixed(1) : "0.0";

      dayBranchesList.sort((a, b) => b.admissions - a.admissions);
      dayUsersList.sort((a, b) => b.admissions - a.admissions);

      dailySummary.push({
        key: dateStr,
        date: dateStr,
        displayDate,
        weekday,
        admissions: dayAdmissions,
        online_mode: dayOnline,
        classroom_mode: dayClassroom,
        all_leads: dayLeads,
        conversion_pct: convPct,
        ...daySources,
        sub_sources: daySubSources,
        regions: dayRegionsList,
        dayBranches: dayBranchesList,
        dayUsers: dayUsersList,
      });
    });

    const allBranches = Object.values(branchesMap)
      .map((b) => ({
        ...b,
        dailyHistory: Object.values(b.dailyMap).sort((a, b2) =>
          (a.date || "").localeCompare(b2.date || ""),
        ),
        usersList: Object.values(b.usersMap).sort(
          (a, b2) => b2.admissions - a.admissions,
        ),
      }))
      .sort((a, b) => b.admissions - a.admissions);

    const allUsers = Object.values(usersMap)
      .map((u) => ({
        ...u,
        dailyHistory: Object.values(u.dailyMap).sort((a, b) =>
          a.date.localeCompare(b.date),
        ),
      }))
      .sort((a, b) => b.admissions - a.admissions);

    const daysCount = dailySummary.length;
    const dailyAvg =
      daysCount > 0 ? (grandAdmissions / daysCount).toFixed(1) : "0.0";
    const classroomAvg =
      daysCount > 0 ? (grandClassroomMode / daysCount).toFixed(1) : "0.0";
    const onlineAvg =
      daysCount > 0 ? (grandOnlineMode / daysCount).toFixed(1) : "0.0";
    const modeDenominator =
      grandClassroomMode + grandOnlineMode > 0
        ? grandClassroomMode + grandOnlineMode
        : grandAdmissions;
    const classroomShare =
      modeDenominator > 0
        ? ((grandClassroomMode / modeDenominator) * 100).toFixed(1)
        : "0.0";
    const onlineShare =
      modeDenominator > 0
        ? ((grandOnlineMode / modeDenominator) * 100).toFixed(1)
        : "0.0";
    const conversionRate =
      grandAllLeads > 0
        ? ((grandAdmissions / grandAllLeads) * 100).toFixed(1)
        : "0.0";

    return {
      dailySummary,
      allBranches,
      allUsers,
      totals: {
        daysCount,
        total_admissions: grandAdmissions,
        online_mode: grandOnlineMode,
        classroom_mode: grandClassroomMode,
        all_leads: grandAllLeads,
        daily_avg: dailyAvg,
        classroom_avg: classroomAvg,
        online_avg: onlineAvg,
        classroom_share: classroomShare,
        online_share: onlineShare,
        conversion_rate: conversionRate,
        sources: grandSources,
        sub_sources: grandSubSources,
      },
    };
  }, [rawDateWiseReports, selectedRegionId, selectedBranchId, selectedUserId]);

  // Search filtering per tab
  const q = searchQuery.trim().toLowerCase();

  const filteredDaily = useMemo(() => {
    if (!q) return parsedData.dailySummary;
    return parsedData.dailySummary.filter(
      (d) =>
        d.displayDate.toLowerCase().includes(q) ||
        d.weekday.toLowerCase().includes(q) ||
        d.date.toLowerCase().includes(q),
    );
  }, [parsedData.dailySummary, q]);

  const filteredBranches = useMemo(() => {
    if (!q) return parsedData.allBranches;
    return parsedData.allBranches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.region_name.toLowerCase().includes(q),
    );
  }, [parsedData.allBranches, q]);

  const filteredUsers = useMemo(() => {
    if (!q) return parsedData.allUsers;
    return parsedData.allUsers.filter(
      (u) =>
        u.user_name.toLowerCase().includes(q) ||
        u.view_user_id.toLowerCase().includes(q) ||
        u.branch_name.toLowerCase().includes(q) ||
        u.region_name.toLowerCase().includes(q),
    );
  }, [parsedData.allUsers, q]);

  // Precomputed Daily Footer Sums
  const dailyFooterSums = useMemo(() => {
    const out = {
      admissions: 0,
      classroom_mode: 0,
      online_mode: 0,
      all_leads: 0,
      direct: 0,
      website: 0,
      reference: 0,
      smo: 0,
      call: 0,
      live_chat: 0,
    };
    filteredDaily.forEach((d) => {
      out.admissions += d.admissions || 0;
      out.classroom_mode += d.classroom_mode || 0;
      out.online_mode += d.online_mode || 0;
      out.all_leads += d.all_leads || 0;
      SOURCE_FIELDS.forEach((sf) => {
        out[sf.key] += d[sf.key] || 0;
      });
    });
    out.conversion_pct =
      out.all_leads > 0
        ? ((out.admissions / out.all_leads) * 100).toFixed(1)
        : "0.0";
    return out;
  }, [filteredDaily]);

  // Matrix Dates (oldest -> newest)
  const matrixDates = useMemo(() => {
    return (parsedData.dailySummary || []).map((d) => {
      const m = moment(d.date, "YYYY-MM-DD", true);
      return {
        key: d.date,
        displayDate: d.displayDate,
        weekday: d.weekday,
        shortDate: m.isValid() ? m.format("DD MMM") : d.displayDate,
        shortDay: m.isValid() ? m.format("ddd") : d.weekday.slice(0, 3),
      };
    });
  }, [parsedData.dailySummary]);

  const branchMatrixTotals = useMemo(() => {
    const perDate = {};
    let grandTotal = 0;
    matrixDates.forEach((d) => {
      perDate[d.key] = 0;
    });
    filteredBranches.forEach((b) => {
      grandTotal += b.admissions || 0;
      matrixDates.forEach((d) => {
        perDate[d.key] += b.dailyMap?.[d.key]?.admissions || 0;
      });
    });
    return { perDate, grandTotal };
  }, [filteredBranches, matrixDates]);

  const userMatrixTotals = useMemo(() => {
    const perDate = {};
    let grandTotal = 0;
    matrixDates.forEach((d) => {
      perDate[d.key] = 0;
    });
    filteredUsers.forEach((u) => {
      grandTotal += u.admissions || 0;
      matrixDates.forEach((d) => {
        perDate[d.key] += u.dailyMap?.[d.key]?.admissions || 0;
      });
    });
    return { perDate, grandTotal };
  }, [filteredUsers, matrixDates]);

  // ---------------------------------------------------------------------------
  // AntD Columns Definitions
  // ---------------------------------------------------------------------------
  const dailyColumns = useMemo(
    () => [
      {
        title: "Date",
        dataIndex: "displayDate",
        key: "displayDate",
        fixed: "left",
        width: 150,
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
        title: "Admissions",
        dataIndex: "admissions",
        key: "admissions",
        align: "right",
        width: 120,
        sorter: (a, b) => a.admissions - b.admissions,
        render: (val) => (
          <span
            style={{
              fontWeight: 700,
              color: val > 0 ? "#4f46e5" : "#94a3b8",
            }}
          >
            {formatCount(val)}
          </span>
        ),
      },
      {
        title: "Classroom",
        dataIndex: "classroom_mode",
        key: "classroom_mode",
        align: "right",
        width: 120,
        sorter: (a, b) => a.classroom_mode - b.classroom_mode,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#059669" }}>
            {formatCount(val)}
          </span>
        ),
      },
      {
        title: "Online",
        dataIndex: "online_mode",
        key: "online_mode",
        align: "right",
        width: 100,
        sorter: (a, b) => a.online_mode - b.online_mode,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#0284c7" }}>
            {formatCount(val)}
          </span>
        ),
      },
      {
        title: "Leads",
        dataIndex: "all_leads",
        key: "all_leads",
        align: "right",
        width: 100,
        sorter: (a, b) => a.all_leads - b.all_leads,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#7c3aed" }}>
            {formatCount(val)}
          </span>
        ),
      },
      {
        title: "Conv. %",
        dataIndex: "conversion_pct",
        key: "conversion_pct",
        align: "right",
        width: 95,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#475569" }}>{val}%</span>
        ),
      },
      ...SOURCE_FIELDS.map((sf) => ({
        title: sf.label,
        dataIndex: sf.key,
        key: sf.key,
        align: "right",
        width: 110,
        sorter: (a, b) => (a[sf.key] || 0) - (b[sf.key] || 0),
        render: (val) => (
          <span
            style={{
              fontWeight: val > 0 ? 600 : 400,
              color: val > 0 ? sf.color : "#94a3b8",
            }}
          >
            {formatCount(val)}
          </span>
        ),
      })),
    ],
    [],
  );

  const branchSummaryColumns = useMemo(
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
        width: 175,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#0f172a" }}>{val}</span>
        ),
      },
      {
        title: "Region",
        dataIndex: "region_name",
        key: "region_name",
        width: 120,
        render: (val) => renderRegionTag(val),
      },
      {
        title: "Users",
        dataIndex: "usersList",
        key: "usersCount",
        align: "center",
        width: 100,
        render: (list) => (
          <span style={{ fontWeight: 600, color: "#334155" }}>
            {Array.isArray(list) ? list.length : 0}
          </span>
        ),
      },
      {
        title: "Admissions",
        dataIndex: "admissions",
        key: "admissions",
        align: "right",
        width: 130,
        sorter: (a, b) => a.admissions - b.admissions,
        render: (val) => (
          <span
            style={{
              fontWeight: 700,
              color: val > 0 ? "#4f46e5" : "#94a3b8",
            }}
          >
            {formatCount(val)}
          </span>
        ),
      },
      {
        title: "Share %",
        dataIndex: "admissions",
        key: "share_pct",
        align: "right",
        fixed: "right",
        width: 170,
        render: (val) => {
          const pct =
            parsedData.totals.total_admissions > 0
              ? ((val / parsedData.totals.total_admissions) * 100).toFixed(1)
              : "0.0";
          return (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 6,
                  borderRadius: 99,
                  background: "#e2e8f0",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, Number(pct))}%`,
                    height: "100%",
                    background: "#4f46e5",
                    borderRadius: 99,
                  }}
                />
              </div>
              <span style={{ fontWeight: 700, color: "#334155", minWidth: 42 }}>
                {pct}%
              </span>
            </div>
          );
        },
      },
    ],
    [parsedData.totals.total_admissions],
  );

  const branchHorizontalColumns = useMemo(() => {
    const fixedLeft = [
      {
        title: "#",
        key: "idx",
        width: 48,
        align: "center",
        fixed: "left",
        render: (_, __, idx) => (
          <span style={{ fontWeight: 600, color: "#64748b" }}>{idx + 1}</span>
        ),
      },
      {
        title: "Branch",
        dataIndex: "name",
        key: "name",
        fixed: "left",
        width: 150,
        render: (val) => (
          <span style={{ fontWeight: 600, color: "#0f172a" }}>{val}</span>
        ),
      },
      {
        title: "Region",
        dataIndex: "region_name",
        key: "region_name",
        fixed: "left",
        width: 105,
        render: (val) => renderRegionTag(val),
      },
    ];

    const dateCols = matrixDates.map((d) => ({
      title: (
        <div style={{ textAlign: "center", lineHeight: 1.2 }}>
          <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "11px" }}>
            {d.shortDate}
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
      key: `br-date-${d.key}`,
      align: "right",
      width: 112,
      sorter: (a, b) =>
        (a.dailyMap?.[d.key]?.admissions || 0) -
        (b.dailyMap?.[d.key]?.admissions || 0),
      render: (_, row) => {
        const dayCell = row.dailyMap?.[d.key];
        const count = dayCell?.admissions || 0;
        if (!count) return EMPTY_MATRIX_CELL;
        return (
          <div
            className="accounts_matrix_cell"
            onMouseEnter={(e) =>
              matrixTooltipRef.current?.show(
                {
                  count,
                  displayDate: d.displayDate,
                  weekday: d.weekday,
                  entityType: "branch",
                  entityName: row.name,
                  subLabel: row.region_name,
                  rangeTotal: row.admissions,
                  topUsers: dayCell?.topUsers || [],
                },
                e.currentTarget,
              )
            }
            onMouseLeave={() => matrixTooltipRef.current?.hide()}
          >
            <div style={{ fontWeight: 700, color: "#4f46e5" }}>
              {formatCount(count)}
            </div>
          </div>
        );
      },
    }));

    const fixedRight = {
      title: "Total",
      dataIndex: "admissions",
      key: "total",
      fixed: "right",
      align: "right",
      width: 128,
      sorter: (a, b) => a.admissions - b.admissions,
      render: (val) => (
        <span style={{ fontWeight: 800, color: "#4f46e5" }}>
          {formatCount(val)}
        </span>
      ),
    };

    return [...fixedLeft, ...dateCols, fixedRight];
  }, [matrixDates]);

  const userSummaryColumns = useMemo(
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
        key: "user",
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
        key: "branch_name",
        width: 150,
        render: (val) => (
          <span style={{ color: "#334155", fontWeight: 500 }}>{val}</span>
        ),
      },
      {
        title: "Region",
        dataIndex: "region_name",
        key: "region_name",
        width: 115,
        render: (val) => renderRegionTag(val),
      },
      {
        title: "Admissions",
        dataIndex: "admissions",
        key: "admissions",
        align: "right",
        width: 130,
        sorter: (a, b) => a.admissions - b.admissions,
        render: (val) => (
          <span
            style={{
              fontWeight: 700,
              color: val > 0 ? "#4f46e5" : "#94a3b8",
            }}
          >
            {formatCount(val)}
          </span>
        ),
      },
      {
        title: "Share %",
        dataIndex: "admissions",
        key: "share_pct",
        align: "right",
        fixed: "right",
        width: 170,
        render: (val) => {
          const pct =
            parsedData.totals.total_admissions > 0
              ? ((val / parsedData.totals.total_admissions) * 100).toFixed(1)
              : "0.0";
          return (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 6,
                  borderRadius: 99,
                  background: "#e2e8f0",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(100, Number(pct))}%`,
                    height: "100%",
                    background: "#4f46e5",
                    borderRadius: 99,
                  }}
                />
              </div>
              <span style={{ fontWeight: 700, color: "#334155", minWidth: 42 }}>
                {pct}%
              </span>
            </div>
          );
        },
      },
    ],
    [parsedData.totals.total_admissions],
  );

  const userHorizontalColumns = useMemo(() => {
    const fixedLeft = [
      {
        title: "#",
        key: "idx",
        width: 48,
        align: "center",
        fixed: "left",
        render: (_, __, idx) => (
          <span style={{ fontWeight: 600, color: "#64748b" }}>{idx + 1}</span>
        ),
      },
      {
        title: "User",
        key: "user",
        fixed: "left",
        width: 195,
        render: (_, r) => (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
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
        key: "branch_name",
        fixed: "left",
        width: 130,
        render: (val) => (
          <span style={{ fontWeight: 500, color: "#334155" }}>{val}</span>
        ),
      },
      {
        title: "Region",
        dataIndex: "region_name",
        key: "region_name",
        fixed: "left",
        width: 100,
        render: (val) => renderRegionTag(val),
      },
    ];

    const dateCols = matrixDates.map((d) => ({
      title: (
        <div style={{ textAlign: "center", lineHeight: 1.2 }}>
          <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "11px" }}>
            {d.shortDate}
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
      key: `usr-date-${d.key}`,
      align: "right",
      width: 112,
      sorter: (a, b) =>
        (a.dailyMap?.[d.key]?.admissions || 0) -
        (b.dailyMap?.[d.key]?.admissions || 0),
      render: (_, row) => {
        const count = row.dailyMap?.[d.key]?.admissions || 0;
        if (!count) return EMPTY_MATRIX_CELL;
        return (
          <div
            className="accounts_matrix_cell"
            onMouseEnter={(e) =>
              matrixTooltipRef.current?.show(
                {
                  count,
                  displayDate: d.displayDate,
                  weekday: d.weekday,
                  entityType: "user",
                  entityName: row.user_name,
                  entityBadge: row.view_user_id,
                  subLabel: row.branch_name,
                  rangeTotal: row.admissions,
                },
                e.currentTarget,
              )
            }
            onMouseLeave={() => matrixTooltipRef.current?.hide()}
          >
            <div style={{ fontWeight: 700, color: "#4f46e5" }}>
              {formatCount(count)}
            </div>
          </div>
        );
      },
    }));

    const fixedRight = {
      title: "Total",
      dataIndex: "admissions",
      key: "total",
      fixed: "right",
      align: "right",
      width: 128,
      sorter: (a, b) => a.admissions - b.admissions,
      render: (val) => (
        <span style={{ fontWeight: 800, color: "#4f46e5" }}>
          {formatCount(val)}
        </span>
      ),
    };

    return [...fixedLeft, ...dateCols, fixedRight];
  }, [matrixDates]);

  // ---------------------------------------------------------------------------
  // Exports: Excel & Paginated PDF
  // ---------------------------------------------------------------------------
  const handleExportExcel = () => {
    if (isLoading || parsedData.dailySummary.length === 0) {
      CommonMessage("warning", "No admissions data available to export");
      return;
    }
    try {
      const wb = XLSX.utils.book_new();
      const sStr = selectedDates?.[0]
        ? moment(selectedDates[0]).format("DD MMM YYYY")
        : "";
      const eStr = selectedDates?.[1]
        ? moment(selectedDates[1]).format("DD MMM YYYY")
        : "";

      const overviewRows = [
        { Metric: "Report", Value: "Admissions Detailed Report" },
        { Metric: "Date Range", Value: `${sStr} to ${eStr}` },
        {
          Metric: "Mode Filter",
          Value: selectedModeOfTraining || "All Modes",
        },
        {
          Metric: "Total Admissions",
          Value: parsedData.totals.total_admissions,
        },
        { Metric: "Classroom Mode", Value: parsedData.totals.classroom_mode },
        { Metric: "Online Mode", Value: parsedData.totals.online_mode },
        { Metric: "Total Qualified Leads", Value: parsedData.totals.all_leads },
        {
          Metric: "Conversion Rate %",
          Value: `${parsedData.totals.conversion_rate}%`,
        },
        { Metric: "Daily Avg Admissions", Value: parsedData.totals.daily_avg },
        ...SOURCE_FIELDS.map((sf) => ({
          Metric: `Source - ${sf.label}`,
          Value: parsedData.totals.sources[sf.key] || 0,
        })),
        ...SUB_SOURCE_FIELDS.map((ssf) => ({
          Metric: `Sub-Source - ${ssf.label}`,
          Value: parsedData.totals.sub_sources[ssf.key] || 0,
        })),
      ];
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(overviewRows),
        "Overview KPIs",
      );

      const dailyRows = parsedData.dailySummary.map((d) => {
        const row = {
          Date: d.displayDate,
          Day: d.weekday,
          Admissions: d.admissions,
          Classroom: d.classroom_mode,
          Online: d.online_mode,
          Leads: d.all_leads,
          "Conv %": `${d.conversion_pct}%`,
        };
        SOURCE_FIELDS.forEach((sf) => {
          row[sf.label] = d[sf.key] || 0;
        });
        SUB_SOURCE_FIELDS.forEach((ssf) => {
          row[ssf.label] = d.sub_sources?.[ssf.key] || 0;
        });
        return row;
      });
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(dailyRows),
        "Date-Wise Ledger",
      );

      const branchSummaryRows = parsedData.allBranches.map((b) => ({
        Branch: b.name,
        Region: b.region_name,
        Users: b.usersList.length,
        Admissions: b.admissions,
        "Share %":
          parsedData.totals.total_admissions > 0
            ? `${((b.admissions / parsedData.totals.total_admissions) * 100).toFixed(1)}%`
            : "0.0%",
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(branchSummaryRows),
        "Branch Summary",
      );

      const branchMatrixRows = parsedData.allBranches.map((b) => {
        const r = { Branch: b.name, Region: b.region_name };
        matrixDates.forEach((d) => {
          r[d.displayDate] = b.dailyMap?.[d.key]?.admissions || 0;
        });
        r.Total = b.admissions;
        return r;
      });
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(branchMatrixRows),
        "Branch Date-Wise",
      );

      const userSummaryRows = parsedData.allUsers.map((u) => ({
        "User ID": u.view_user_id,
        "User Name": u.user_name,
        Branch: u.branch_name,
        Region: u.region_name,
        Admissions: u.admissions,
        "Share %":
          parsedData.totals.total_admissions > 0
            ? `${((u.admissions / parsedData.totals.total_admissions) * 100).toFixed(1)}%`
            : "0.0%",
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(userSummaryRows),
        "User Summary",
      );

      const userMatrixRows = parsedData.allUsers.map((u) => {
        const r = {
          "User ID": u.view_user_id,
          "User Name": u.user_name,
          Branch: u.branch_name,
          Region: u.region_name,
        };
        matrixDates.forEach((d) => {
          r[d.displayDate] = u.dailyMap?.[d.key]?.admissions || 0;
        });
        r.Total = u.admissions;
        return r;
      });
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(userMatrixRows),
        "User Date-Wise",
      );

      const sFile = selectedDates?.[0]
        ? moment(selectedDates[0]).format("DD-MMM-YYYY")
        : "Start";
      const eFile = selectedDates?.[1]
        ? moment(selectedDates[1]).format("DD-MMM-YYYY")
        : "End";
      XLSX.writeFile(
        wb,
        `Admissions Detailed Report ${sFile} to ${eFile}.xlsx`,
      );
      CommonMessage("success", "Excel report downloaded!");
    } catch (err) {
      console.error("Excel export error:", err);
      CommonMessage("error", "Failed to export Excel report");
    }
  };

  const handleExportPDF = async () => {
    if (isLoading) {
      CommonMessage("warning", "Please wait for data to finish loading");
      return;
    }
    try {
      setIsExporting(true);
      CommonMessage("info", "Generating Admissions Detailed PDF...");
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
      pdf.save(`Admissions Detailed Report ${sStr} to ${eStr}.pdf`);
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
              Date-wise, Branch & User sheets
            </span>
          </div>
        </div>
      ),
      onClick: handleExportExcel,
    },
  ];

  // Expandable row for Date-Wise Ledger (matches AccountsDetailsReport Regional & Branch Activity cards)
  const renderDailyExpanded = (record) => (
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
            fontSize: "12px",
            fontWeight: 700,
            color: "#1e293b",
          }}
        >
          Regional & Branch Activity — {record.displayDate} ({record.weekday})
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#64748b",
            }}
          >
            Sub-Sources:
          </span>
          {SUB_SOURCE_FIELDS.map((ssf) => {
            const val = record.sub_sources?.[ssf.key] || 0;
            return (
              <Tag
                key={ssf.key}
                color={val > 0 ? "geekblue" : "default"}
                style={{ margin: 0, fontSize: "10.5px", fontWeight: 600 }}
              >
                {ssf.label}: {formatCount(val)}
              </Tag>
            );
          })}
        </div>
      </div>

      <Row gutter={[12, 12]}>
        {(record.regions || []).map((reg, rIdx) => (
          <Col xs={24} sm={12} lg={8} key={reg.region_id || rIdx}>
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
                <span
                  style={{
                    fontSize: 13,
                    color: "#4f46e5",
                    fontWeight: 700,
                  }}
                >
                  Admissions: {formatCount(reg.admissions)}
                </span>
              </div>

              {(reg.branches || []).map((br, bIdx) => (
                <div key={br.branch_id || bIdx} style={{ marginBottom: 6 }}>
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
                    <span
                      style={{
                        color: br.admissions > 0 ? "#4f46e5" : "#64748b",
                      }}
                    >
                      {formatCount(br.admissions)}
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
                          key={u.id || uIdx}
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
                          <span style={{ fontWeight: 600, color: "#4f46e5" }}>
                            {formatCount(u.count)}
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
  );

  return (
    <div className="presales_report_wrapper">
      {/* 1. Header Bar */}
      <div className="presales_header_card" style={{ marginBottom: 14 }}>
        <div className="presales_header_left">
          {onBack && (
            <Tooltip placement="top" title="Back to Reports">
              <Button onClick={onBack} className="wcd-back-btn">
                <FiArrowLeft size={16} />
              </Button>
            </Tooltip>
          )}
          <div className="admission_header_icon_box">
            <HiOutlineAcademicCap />
          </div>
          <div>
            <h1 className="presales_header_title">Admissions Report</h1>
            <p className="presales_header_subtitle">
              Date-wise enrollment ledger, branch breakdown, and user
              performance analytics
            </p>
          </div>
        </div>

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
                  <RedoOutlined spin style={{ color: "#10b981" }} />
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

      {/* 2. Top-Level Tabs: Summary | Detailed */}
      <div className="accounts_main_tabs_bar">
        <button
          type="button"
          className="accounts_main_tab_btn"
          onClick={() =>
            onSwitchTab &&
            onSwitchTab("summary", {
              selectedDates,
              selectedModeOfTraining,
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

      {/* 3. Filters Row */}
      <Row gutter={[12, 8]} style={{ marginTop: "0px" }}>
        <Col xs={24} sm={24} md={24} lg={22}>
          <Row gutter={12} align="middle" wrap={false}>
            <Col flex="1.5 1 0%">
              <CommonMuiCustomDatePicker
                label="Filter by Joining Date"
                width="100%"
                value={selectedDates}
                onDateChange={(dates) => {
                  setSelectedDates(dates);
                  fetchDetailsData({
                    startDate: dates?.[0],
                    endDate: dates?.[1],
                  });
                }}
              />
            </Col>

            <Col flex={downlineUsers.length < 2 ? "1.1 1 0%" : "1 1 0%"}>
              <CommonSelectField
                height="33px"
                label="Select Mode Of Training"
                labelMarginTop="0px"
                labelFontSize="10.5px"
                options={[
                  { id: "Online", name: " Online" },
                  { id: "Classroom", name: " Classroom" },
                ]}
                width="100%"
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedModeOfTraining(val);
                  fetchDetailsData({ modeOfTraining: val });
                }}
                value={selectedModeOfTraining}
              />
            </Col>

            <Col flex="1 1 0%">
              {downlineUsers.length < 2 ? null : (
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
                    if (value) {
                      getBranchesData(value);
                    } else {
                      setFilterBranchOptions([]);
                    }
                    fetchUsersDropdown(value, null);
                    fetchDetailsData({
                      regionId: value,
                      branchId: null,
                      user_ids: [],
                    });
                  }}
                  value={selectedRegionId}
                  disableClearable={isRegionDisabled ? true : false}
                  disabled={isRegionDisabled}
                />
              )}
            </Col>

            <Col flex="1 1 0%">
              {downlineUsers.length < 2 ? null : (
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
                  disabled={selectedRegionId == 3 ? true : false}
                />
              )}
            </Col>

            <Col flex="1 1 0%">
              {downlineUsers.length < 2 ? null : (
                <CommonMultiSelectField
                  height="34px"
                  label="Select User"
                  labelMarginTop="1px"
                  labelFontSize="11px"
                  width="100%"
                  options={counselorUsers}
                  onChange={handleSelectUser}
                  onBlur={handleSelectUserBlur}
                  value={selectedUserId}
                />
              )}
            </Col>
          </Row>
        </Col>
      </Row>

      <Divider className="customer_statusupdate_divider" />

      {/* 4. Main Content */}
      {isLoading ? (
        <AdmissionDetailsSkeleton />
      ) : (
        <>
          {/* 4 KPI Cards */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Total Admissions</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#059669", marginTop: 2 }}
                    >
                      {formatCount(parsedData.totals.total_admissions)}
                    </h3>
                  </div>
                  <div
                    className="presales_stat_icon_wrapper"
                    style={{ background: "#ecfdf5", color: "#059669" }}
                  >
                    <HiOutlineAcademicCap size={20} />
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
                    Daily Avg: {parsedData.totals.daily_avg} (
                    {parsedData.totals.daysCount} days)
                  </span>
                </div>
              </div>
            </Col>

            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Classroom Mode</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#4f46e5", marginTop: 2 }}
                    >
                      {formatCount(parsedData.totals.classroom_mode)}
                    </h3>
                  </div>
                  <div
                    className="presales_stat_icon_wrapper"
                    style={{ background: "#eef2ff", color: "#4f46e5" }}
                  >
                    <HiOutlineBuildingOffice2 size={20} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span
                    className="presales_badge"
                    style={{
                      background: "#eef2ff",
                      color: "#4338ca",
                      border: "1px solid #c7d2fe",
                    }}
                  >
                    {parsedData.totals.classroom_share}% Share • Avg{" "}
                    {parsedData.totals.classroom_avg}/day
                  </span>
                </div>
              </div>
            </Col>

            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Online Mode</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#0284c7", marginTop: 2 }}
                    >
                      {formatCount(parsedData.totals.online_mode)}
                    </h3>
                  </div>
                  <div
                    className="presales_stat_icon_wrapper"
                    style={{ background: "#e0f2fe", color: "#0284c7" }}
                  >
                    <FiTrendingUp size={19} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span
                    className="presales_badge"
                    style={{
                      background: "#e0f2fe",
                      color: "#0369a1",
                      border: "1px solid #bae6fd",
                    }}
                  >
                    {parsedData.totals.online_share}% Share • Avg{" "}
                    {parsedData.totals.online_avg}/day
                  </span>
                </div>
              </div>
            </Col>

            <Col xs={24} sm={12} md={12} lg={6}>
              <div className="presales_stat_card">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Total Qualified Leads</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#7c3aed", marginTop: 2 }}
                    >
                      {formatCount(parsedData.totals.all_leads)}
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
                    {parsedData.totals.conversion_rate}% Net Conversion
                  </span>
                </div>
              </div>
            </Col>
          </Row>

          {/* Secondary Audit Strip: Admission Sources */}
          <div className="accounts_details_audit_strip">
            {SOURCE_FIELDS.map((sf, idx) => (
              <React.Fragment key={sf.key}>
                {idx > 0 && <div className="accounts_audit_divider" />}
                <div className="accounts_audit_item">
                  <span
                    className="accounts_audit_dot"
                    style={{ background: sf.color }}
                  />
                  <div>
                    <div className="accounts_audit_label">{sf.label}</div>
                    <div
                      className="accounts_audit_val"
                      style={{ color: sf.color }}
                    >
                      {formatCount(parsedData.totals.sources[sf.key] || 0)}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            ))}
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
                  <span>Date-Wise Ledger</span>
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
                  className={`accounts_details_subtab_btn ${uiSubTab === "users" ? "active" : ""}`}
                  onClick={() => handleSubTabChange("users")}
                >
                  <FiUsers size={14} />
                  <span>User Ledger</span>
                  <span className="accounts_details_count_pill">
                    {filteredUsers.length}
                  </span>
                </button>
              </div>

              <div className="accounts_details_toolbar_right">
                {(uiSubTab === "branches" || uiSubTab === "users") && (
                  <div
                    className="accounts_details_subtabs"
                    style={{ padding: 3 }}
                  >
                    <button
                      type="button"
                      className={`accounts_details_subtab_btn ${
                        (uiSubTab === "branches"
                          ? uiBranchViewMode
                          : uiUserViewMode) === "grouped"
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
                          : uiUserViewMode) === "datewise"
                          ? "active"
                          : ""
                      }`}
                      style={{ padding: "4px 12px", fontSize: "12px" }}
                      onClick={() => handleViewModeChange(uiSubTab, "datewise")}
                    >
                      Date-Wise
                    </button>
                  </div>
                )}

                <Input
                  prefix={<FiSearch style={{ color: "#94a3b8" }} />}
                  placeholder={
                    uiSubTab === "daily"
                      ? "Search date or day..."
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
              (uiSubTab === "users" && uiUserViewMode === "datewise")) && (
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
                  <span
                    style={{
                      padding: "4px 11px",
                      borderRadius: 999,
                      border: "1px solid #4f46e5",
                      background: "rgba(79, 70, 229, 0.08)",
                      color: "#4f46e5",
                      fontSize: "11.5px",
                      fontWeight: 700,
                    }}
                  >
                    Admissions Count
                  </span>
                </div>
                <span
                  style={{
                    fontSize: "11.5px",
                    color: "#64748b",
                    fontWeight: 500,
                  }}
                >
                  {matrixDates.length} horizontal date columns (hover any count
                  for full breakdown)
                </span>
              </div>
            )}

            {/* Table Stage */}
            <div
              className={`accounts_table_stage ${isViewPending ? "is-pending" : ""}`}
            >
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
                        (total, col) => total + (col.width || 110),
                        48,
                      ),
                    }}
                    limit={dailyPagination.limit}
                    page_number={dailyPagination.page}
                    totalPageNumber={filteredDaily.length}
                    pageSizeOptions={["10", "15", "30", "50"]}
                    showTotal={(total) => `Showing ${total} Days`}
                    onPaginationChange={({ page, limit }) =>
                      setDailyPagination({ page, limit })
                    }
                    expandable={{
                      expandedRowRender: renderDailyExpanded,
                      expandIcon: ({ expanded, onExpand, record }) =>
                        renderExpandIcon({
                          expanded,
                          onExpand,
                          record,
                          hasChildren:
                            record.regions && record.regions.length > 0,
                        }),
                      rowExpandable: (record) =>
                        record.regions && record.regions.length > 0,
                    }}
                    summary={() => (
                      <Table.Summary>
                        <Table.Summary.Row>
                          <Table.Summary.Cell index={0} />
                          <Table.Summary.Cell index={1}>
                            GRAND TOTAL
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={2} align="right">
                            <span style={{ color: "#4f46e5" }}>
                              {formatCount(dailyFooterSums.admissions)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <span style={{ color: "#059669" }}>
                              {formatCount(dailyFooterSums.classroom_mode)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <span style={{ color: "#0284c7" }}>
                              {formatCount(dailyFooterSums.online_mode)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right">
                            <span style={{ color: "#7c3aed" }}>
                              {formatCount(dailyFooterSums.all_leads)}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={6} align="right">
                            {dailyFooterSums.conversion_pct}%
                          </Table.Summary.Cell>
                          {SOURCE_FIELDS.map((sf, idx) => (
                            <Table.Summary.Cell
                              key={`sum-${sf.key}`}
                              index={7 + idx}
                              align="right"
                            >
                              <span style={{ color: sf.color }}>
                                {formatCount(dailyFooterSums[sf.key])}
                              </span>
                            </Table.Summary.Cell>
                          ))}
                        </Table.Summary.Row>
                      </Table.Summary>
                    )}
                  />
                </div>
              )}

              {activeSubTab === "branches" &&
                (branchViewMode === "grouped" ? (
                  <div key="tab-br-grouped" className="accounts_table_fade_in">
                    <CommonTable
                      className="accounts_details_table"
                      rowKey="key"
                      checkBox="false"
                      floatingScrollOnPageScroll={true}
                      columns={branchSummaryColumns}
                      dataSource={filteredBranches}
                      scroll={{
                        x: branchSummaryColumns.reduce(
                          (total, col) => total + (col.width || 120),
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
                      expandable={{
                        expandedRowRender: (record) => (
                          <BranchExpandedPanel branch={record} />
                        ),
                        expandIcon: ({ expanded, onExpand, record }) =>
                          renderExpandIcon({
                            expanded,
                            onExpand,
                            record,
                            hasChildren:
                              record.dailyHistory?.length > 0 ||
                              record.usersList?.length > 0,
                          }),
                      }}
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
                            <Table.Summary.Cell index={4} align="center">
                              {filteredBranches.reduce(
                                (s, b) => s + (b.usersList?.length || 0),
                                0,
                              )}
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={5} align="right">
                              <span style={{ color: "#4f46e5" }}>
                                {formatCount(
                                  filteredBranches.reduce(
                                    (s, b) => s + (b.admissions || 0),
                                    0,
                                  ),
                                )}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={6} align="right">
                              100.0%
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />
                  </div>
                ) : (
                  <div key="tab-br-datewise" className="accounts_table_fade_in">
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
                        `Showing ${total} Branches × ${matrixDates.length} Dates`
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
                            {matrixDates.map((d, dIdx) => {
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
                                      color: colSum > 0 ? "#4f46e5" : "#94a3b8",
                                    }}
                                  >
                                    {colSum > 0 ? formatCount(colSum) : "–"}
                                  </span>
                                </Table.Summary.Cell>
                              );
                            })}
                            <Table.Summary.Cell
                              index={3 + matrixDates.length}
                              align="right"
                            >
                              <span style={{ color: "#4f46e5" }}>
                                {formatCount(branchMatrixTotals.grandTotal)}
                              </span>
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />
                  </div>
                ))}

              {activeSubTab === "users" &&
                (userViewMode === "grouped" ? (
                  <div key="tab-usr-grouped" className="accounts_table_fade_in">
                    <CommonTable
                      className="accounts_details_table"
                      rowKey="key"
                      checkBox="false"
                      floatingScrollOnPageScroll={true}
                      columns={userSummaryColumns}
                      dataSource={filteredUsers}
                      scroll={{
                        x: userSummaryColumns.reduce(
                          (total, col) => total + (col.width || 120),
                          48,
                        ),
                      }}
                      limit={userPagination.limit}
                      page_number={userPagination.page}
                      totalPageNumber={filteredUsers.length}
                      pageSizeOptions={["10", "20", "50", "100"]}
                      showTotal={(total) => `Showing ${total} Users`}
                      onPaginationChange={({ page, limit }) =>
                        setUserPagination({ page, limit })
                      }
                      expandable={{
                        expandedRowRender: (record) => (
                          <UserExpandedPanel user={record} />
                        ),
                        expandIcon: ({ expanded, onExpand, record }) =>
                          renderExpandIcon({
                            expanded,
                            onExpand,
                            record,
                            hasChildren: record.dailyHistory?.length > 0,
                          }),
                      }}
                      summary={() => (
                        <Table.Summary>
                          <Table.Summary.Row>
                            <Table.Summary.Cell index={0} />
                            <Table.Summary.Cell index={1} align="center">
                              Σ
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={2} colSpan={3}>
                              ALL USERS ({filteredUsers.length})
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={5} align="right">
                              <span style={{ color: "#4f46e5" }}>
                                {formatCount(
                                  filteredUsers.reduce(
                                    (s, u) => s + (u.admissions || 0),
                                    0,
                                  ),
                                )}
                              </span>
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={6} align="right">
                              100.0%
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />
                  </div>
                ) : (
                  <div
                    key="tab-usr-datewise"
                    className="accounts_table_fade_in"
                  >
                    <CommonTable
                      className="accounts_details_table"
                      rowKey="key"
                      checkBox="false"
                      floatingScrollOnPageScroll={true}
                      columns={userHorizontalColumns}
                      dataSource={filteredUsers}
                      scroll={{
                        x: userHorizontalColumns.reduce(
                          (total, col) => total + (col.width || 112),
                          0,
                        ),
                      }}
                      limit={userPagination.limit}
                      page_number={userPagination.page}
                      totalPageNumber={filteredUsers.length}
                      pageSizeOptions={["10", "20", "50", "100"]}
                      showTotal={(total) =>
                        `Showing ${total} Users × ${matrixDates.length} Dates`
                      }
                      onPaginationChange={({ page, limit }) =>
                        setUserPagination({ page, limit })
                      }
                      summary={() => (
                        <Table.Summary>
                          <Table.Summary.Row>
                            <Table.Summary.Cell index={0} align="center">
                              Σ
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={1} colSpan={3}>
                              ALL USERS ({filteredUsers.length})
                            </Table.Summary.Cell>
                            {matrixDates.map((d, dIdx) => {
                              const colSum =
                                userMatrixTotals.perDate[d.key] || 0;
                              return (
                                <Table.Summary.Cell
                                  key={`usr-sum-${d.key}`}
                                  index={4 + dIdx}
                                  align="right"
                                >
                                  <span
                                    style={{
                                      color: colSum > 0 ? "#4f46e5" : "#94a3b8",
                                    }}
                                  >
                                    {colSum > 0 ? formatCount(colSum) : "–"}
                                  </span>
                                </Table.Summary.Cell>
                              );
                            })}
                            <Table.Summary.Cell
                              index={4 + matrixDates.length}
                              align="right"
                            >
                              <span style={{ color: "#4f46e5" }}>
                                {formatCount(userMatrixTotals.grandTotal)}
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

      {/* 5. Off-Screen Tabular PDF Export Pages */}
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
              accent = "#059669",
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
                      fontSize: 15.5,
                      fontWeight: 800,
                      color: accent === "#0f172a" ? "#0f172a" : "#064e3b",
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
                  <div style={{ fontWeight: 700, color: "#059669" }}>
                    {pdfDateRange}
                  </div>
                  <div>Mode: {selectedModeOfTraining || "All Modes"}</div>
                </div>
              </div>
            );

            const pdfPages = [];

            // SECTION 1: Overview KPIs + Date-Wise Ledger
            const dailyList = parsedData.dailySummary || [];
            const dailyFirstLimit = 26;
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

            dailyChunks.forEach((dChunk, dIdx) => {
              const isFirst = dIdx === 0;
              const isLast = dIdx === dailyChunks.length - 1;
              pdfPages.push(
                <div
                  key={`pdf-daily-${dIdx}`}
                  className="accounts_pdf_page"
                  style={PDF_PAGE_STYLE}
                >
                  <div>
                    {renderPdfSectionHeader(
                      isFirst
                        ? "ADMISSIONS DETAILED REPORT — EXECUTIVE OVERVIEW"
                        : `DATE-WISE ADMISSIONS LEDGER (${dIdx + 1}/${dailyChunks.length})`,
                      isFirst
                        ? "Consolidated KPIs, Sources Breakdown & Date-Wise Performance"
                        : "Continued Daily Admissions Ledger",
                      "#059669",
                    )}

                    {isFirst && (
                      <>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(4, 1fr)",
                            gap: 10,
                            marginBottom: 10,
                          }}
                        >
                          {[
                            {
                              label: "TOTAL ADMISSIONS",
                              val: formatCount(
                                parsedData.totals.total_admissions,
                              ),
                              sub: `Daily Avg: ${parsedData.totals.daily_avg}`,
                              color: "#059669",
                              bg: "#ecfdf5",
                            },
                            {
                              label: "CLASSROOM MODE",
                              val: formatCount(
                                parsedData.totals.classroom_mode,
                              ),
                              sub: `${parsedData.totals.classroom_share}% Share`,
                              color: "#4f46e5",
                              bg: "#eef2ff",
                            },
                            {
                              label: "ONLINE MODE",
                              val: formatCount(parsedData.totals.online_mode),
                              sub: `${parsedData.totals.online_share}% Share`,
                              color: "#0284c7",
                              bg: "#e0f2fe",
                            },
                            {
                              label: "QUALIFIED LEADS",
                              val: formatCount(parsedData.totals.all_leads),
                              sub: `${parsedData.totals.conversion_rate}% Conv.`,
                              color: "#7c3aed",
                              bg: "#f5f3ff",
                            },
                          ].map((c) => (
                            <div
                              key={c.label}
                              style={{
                                background: c.bg,
                                border: "1px solid #e2e8f0",
                                borderRadius: 8,
                                padding: "8px 10px",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 8.5,
                                  fontWeight: 700,
                                  color: "#475569",
                                }}
                              >
                                {c.label}
                              </div>
                              <div
                                style={{
                                  fontSize: 16,
                                  fontWeight: 800,
                                  color: c.color,
                                  margin: "2px 0",
                                }}
                              >
                                {c.val}
                              </div>
                              <div style={{ fontSize: 8.5, color: "#64748b" }}>
                                {c.sub}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            borderRadius: 6,
                            padding: "6px 10px",
                            marginBottom: 12,
                            fontSize: 9,
                          }}
                        >
                          {SOURCE_FIELDS.map((sf) => (
                            <div key={sf.key}>
                              <span style={{ color: "#64748b" }}>
                                {sf.label}:{" "}
                              </span>
                              <strong style={{ color: sf.color }}>
                                {formatCount(
                                  parsedData.totals.sources[sf.key] || 0,
                                )}
                              </strong>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 8.5,
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#065f46", color: "#ffffff" }}>
                          <th style={{ padding: "5px 4px", textAlign: "left" }}>
                            Date
                          </th>
                          <th style={{ padding: "5px 4px", textAlign: "left" }}>
                            Day
                          </th>
                          <th
                            style={{ padding: "5px 4px", textAlign: "right" }}
                          >
                            Adm.
                          </th>
                          <th
                            style={{ padding: "5px 4px", textAlign: "right" }}
                          >
                            Class
                          </th>
                          <th
                            style={{ padding: "5px 4px", textAlign: "right" }}
                          >
                            Online
                          </th>
                          <th
                            style={{ padding: "5px 4px", textAlign: "right" }}
                          >
                            Leads
                          </th>
                          <th
                            style={{ padding: "5px 4px", textAlign: "right" }}
                          >
                            Conv%
                          </th>
                          {SOURCE_FIELDS.map((sf) => (
                            <th
                              key={sf.key}
                              style={{ padding: "5px 4px", textAlign: "right" }}
                            >
                              {sf.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {dChunk.map((d, idx) => (
                          <tr
                            key={d.date || idx}
                            style={{
                              background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                              borderBottom: "1px solid #e2e8f0",
                            }}
                          >
                            <td style={{ padding: "4px", fontWeight: 700 }}>
                              {d.displayDate}
                            </td>
                            <td style={{ padding: "4px", color: "#475569" }}>
                              {d.weekday.slice(0, 3)}
                            </td>
                            <td
                              style={{
                                padding: "4px",
                                textAlign: "right",
                                fontWeight: 800,
                                color: "#059669",
                              }}
                            >
                              {formatCount(d.admissions)}
                            </td>
                            <td
                              style={{
                                padding: "4px",
                                textAlign: "right",
                                color: "#4f46e5",
                              }}
                            >
                              {formatCount(d.classroom_mode)}
                            </td>
                            <td
                              style={{
                                padding: "4px",
                                textAlign: "right",
                                color: "#0284c7",
                              }}
                            >
                              {formatCount(d.online_mode)}
                            </td>
                            <td
                              style={{
                                padding: "4px",
                                textAlign: "right",
                                color: "#7c3aed",
                              }}
                            >
                              {formatCount(d.all_leads)}
                            </td>
                            <td style={{ padding: "4px", textAlign: "right" }}>
                              {d.conversion_pct}%
                            </td>
                            {SOURCE_FIELDS.map((sf) => (
                              <td
                                key={sf.key}
                                style={{ padding: "4px", textAlign: "right" }}
                              >
                                {formatCount(d[sf.key] || 0)}
                              </td>
                            ))}
                          </tr>
                        ))}

                        {isLast && (
                          <tr
                            style={{
                              background: "#ecfdf5",
                              borderTop: "2px solid #059669",
                              fontWeight: 800,
                            }}
                          >
                            <td
                              colSpan={2}
                              style={{ padding: "5px 4px", color: "#064e3b" }}
                            >
                              GRAND TOTAL
                            </td>
                            <td
                              style={{
                                padding: "5px 4px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatCount(parsedData.totals.total_admissions)}
                            </td>
                            <td
                              style={{
                                padding: "5px 4px",
                                textAlign: "right",
                                color: "#4f46e5",
                              }}
                            >
                              {formatCount(parsedData.totals.classroom_mode)}
                            </td>
                            <td
                              style={{
                                padding: "5px 4px",
                                textAlign: "right",
                                color: "#0284c7",
                              }}
                            >
                              {formatCount(parsedData.totals.online_mode)}
                            </td>
                            <td
                              style={{
                                padding: "5px 4px",
                                textAlign: "right",
                                color: "#7c3aed",
                              }}
                            >
                              {formatCount(parsedData.totals.all_leads)}
                            </td>
                            <td
                              style={{ padding: "5px 4px", textAlign: "right" }}
                            >
                              {parsedData.totals.conversion_rate}%
                            </td>
                            {SOURCE_FIELDS.map((sf) => (
                              <td
                                key={sf.key}
                                style={{
                                  padding: "5px 4px",
                                  textAlign: "right",
                                }}
                              >
                                {formatCount(
                                  parsedData.totals.sources[sf.key] || 0,
                                )}
                              </td>
                            ))}
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>,
              );
            });

            // SECTION 2: Branch Performance Breakdown — Summary
            const branchList = parsedData.allBranches || [];
            const branchChunks = chunkArray(branchList, 36);
            branchChunks.forEach((bChunk, bIdx) => {
              const isLastBranchChunk = bIdx === branchChunks.length - 1;
              pdfPages.push(
                <div
                  key={`pdf-branch-sum-${bIdx}`}
                  className="accounts_pdf_page"
                  style={PDF_PAGE_STYLE}
                >
                  <div>
                    {renderPdfSectionHeader(
                      `BRANCH PERFORMANCE BREAKDOWN — SUMMARY${
                        branchChunks.length > 1
                          ? ` (${bIdx + 1}/${branchChunks.length})`
                          : ""
                      }`,
                      `${branchList.length} Branches Consolidated Totals`,
                      "#059669",
                    )}
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 9.5,
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#065f46", color: "#ffffff" }}>
                          <th style={{ padding: "6px", textAlign: "left" }}>
                            Branch
                          </th>
                          <th style={{ padding: "6px", textAlign: "center" }}>
                            Region
                          </th>
                          <th style={{ padding: "6px", textAlign: "center" }}>
                            Users
                          </th>
                          <th style={{ padding: "6px", textAlign: "right" }}>
                            Admissions
                          </th>
                          <th style={{ padding: "6px", textAlign: "right" }}>
                            Share %
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {bChunk.map((b, idx) => {
                          const pct =
                            parsedData.totals.total_admissions > 0
                              ? (
                                  (b.admissions /
                                    parsedData.totals.total_admissions) *
                                  100
                                ).toFixed(1)
                              : "0.0";
                          return (
                            <tr
                              key={b.id || idx}
                              style={{
                                background:
                                  idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                                borderBottom: "1px solid #e2e8f0",
                              }}
                            >
                              <td
                                style={{ padding: "5px 6px", fontWeight: 700 }}
                              >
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
                                {b.usersList?.length || 0}
                              </td>
                              <td
                                style={{
                                  padding: "5px 6px",
                                  textAlign: "right",
                                  color: "#059669",
                                  fontWeight: 700,
                                }}
                              >
                                {formatCount(b.admissions)}
                              </td>
                              <td
                                style={{
                                  padding: "5px 6px",
                                  textAlign: "right",
                                }}
                              >
                                {pct}%
                              </td>
                            </tr>
                          );
                        })}

                        {isLastBranchChunk && (
                          <tr
                            style={{
                              background: "#ecfdf5",
                              borderTop: "2px solid #059669",
                              fontWeight: 800,
                            }}
                          >
                            <td
                              colSpan={2}
                              style={{ padding: "6px", color: "#064e3b" }}
                            >
                              GRAND TOTAL ({branchList.length} Branches)
                            </td>
                            <td style={{ padding: "6px", textAlign: "center" }}>
                              {branchList.reduce(
                                (s, b) => s + (b.usersList?.length || 0),
                                0,
                              )}
                            </td>
                            <td
                              style={{
                                padding: "6px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatCount(parsedData.totals.total_admissions)}
                            </td>
                            <td style={{ padding: "6px", textAlign: "right" }}>
                              100.0%
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>,
              );
            });

            // SECTION 3: Branch Date-Wise Matrix
            const dateBlocks = chunkArray(matrixDates, 9);
            const branchRowChunks = chunkArray(branchList, 34);
            dateBlocks.forEach((dBlock, dBlockIdx) => {
              branchRowChunks.forEach((bChunk, bRowIdx) => {
                const isLastRowChunk = bRowIdx === branchRowChunks.length - 1;
                pdfPages.push(
                  <div
                    key={`pdf-br-dw-${dBlockIdx}-${bRowIdx}`}
                    className="accounts_pdf_page"
                    style={PDF_PAGE_STYLE}
                  >
                    <div>
                      {renderPdfSectionHeader(
                        `BRANCH BREAKDOWN — DATE-WISE${
                          dateBlocks.length > 1
                            ? ` (Dates ${dBlockIdx + 1}/${dateBlocks.length})`
                            : ""
                        }`,
                        `Daily Admissions per Branch (${dBlock[0]?.shortDate || ""} to ${dBlock[dBlock.length - 1]?.shortDate || ""})`,
                        "#059669",
                      )}
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: 8.5,
                        }}
                      >
                        <thead>
                          <tr
                            style={{ background: "#065f46", color: "#ffffff" }}
                          >
                            <th style={{ padding: "5px", textAlign: "left" }}>
                              Branch
                            </th>
                            <th style={{ padding: "5px", textAlign: "left" }}>
                              Region
                            </th>
                            {dBlock.map((d) => (
                              <th
                                key={d.key}
                                style={{
                                  padding: "5px 4px",
                                  textAlign: "right",
                                }}
                              >
                                {d.shortDate}
                              </th>
                            ))}
                            <th style={{ padding: "5px", textAlign: "right" }}>
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {bChunk.map((b, idx) => (
                            <tr
                              key={b.id || idx}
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
                                }}
                              >
                                {b.name}
                              </td>
                              <td
                                style={{
                                  padding: "4.5px 5px",
                                  color: "#475569",
                                }}
                              >
                                {b.region_name}
                              </td>
                              {dBlock.map((d) => {
                                const val =
                                  b.dailyMap?.[d.key]?.admissions || 0;
                                return (
                                  <td
                                    key={d.key}
                                    style={{
                                      padding: "4.5px 4px",
                                      textAlign: "right",
                                      color: val > 0 ? "#059669" : "#94a3b8",
                                      fontWeight: val > 0 ? 700 : 400,
                                    }}
                                  >
                                    {val > 0 ? formatCount(val) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "4.5px 5px",
                                  textAlign: "right",
                                  fontWeight: 800,
                                  color: "#047857",
                                }}
                              >
                                {formatCount(b.admissions)}
                              </td>
                            </tr>
                          ))}

                          {isLastRowChunk && (
                            <tr
                              style={{
                                background: "#ecfdf5",
                                borderTop: "2px solid #059669",
                                fontWeight: 800,
                              }}
                            >
                              <td
                                colSpan={2}
                                style={{
                                  padding: "5.5px 5px",
                                  color: "#064e3b",
                                }}
                              >
                                GRAND TOTAL
                              </td>
                              {dBlock.map((d) => {
                                const sumVal = branchList.reduce(
                                  (s, br) =>
                                    s + (br.dailyMap?.[d.key]?.admissions || 0),
                                  0,
                                );
                                return (
                                  <td
                                    key={`pdf-br-tot-${d.key}`}
                                    style={{
                                      padding: "5.5px 4px",
                                      textAlign: "right",
                                      color: sumVal > 0 ? "#059669" : "#94a3b8",
                                    }}
                                  >
                                    {sumVal > 0 ? formatCount(sumVal) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "5.5px 5px",
                                  textAlign: "right",
                                  color: "#047857",
                                }}
                              >
                                {formatCount(
                                  branchList.reduce(
                                    (s, br) => s + (br.admissions || 0),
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

            // SECTION 4: USER PERFORMANCE LEDGER — SUMMARY
            const usersList = parsedData.allUsers || [];
            const userSummaryChunks = chunkArray(usersList, 38);
            userSummaryChunks.forEach((uChunk, uIdx) => {
              const isLastUserChunk = uIdx === userSummaryChunks.length - 1;
              pdfPages.push(
                <div
                  key={`pdf-usr-sum-${uIdx}`}
                  className="accounts_pdf_page"
                  style={PDF_PAGE_STYLE}
                >
                  <div>
                    {renderPdfSectionHeader(
                      `USER PERFORMANCE LEDGER — SUMMARY${
                        userSummaryChunks.length > 1
                          ? ` (${uIdx + 1}/${userSummaryChunks.length})`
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
                            User Name
                          </th>
                          <th style={{ padding: "6px 5px", textAlign: "left" }}>
                            Branch
                          </th>
                          <th style={{ padding: "6px 5px", textAlign: "left" }}>
                            Region
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            Admissions
                          </th>
                          <th
                            style={{ padding: "6px 5px", textAlign: "right" }}
                          >
                            Share %
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {uChunk.map((u, idx) => {
                          const pct =
                            parsedData.totals.total_admissions > 0
                              ? (
                                  (u.admissions /
                                    parsedData.totals.total_admissions) *
                                  100
                                ).toFixed(1)
                              : "0.0";
                          return (
                            <tr
                              key={u.id || idx}
                              style={{
                                background:
                                  idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                                borderBottom: "1px solid #e2e8f0",
                              }}
                            >
                              <td
                                style={{
                                  padding: "4px 5px",
                                  fontWeight: 700,
                                  color: "#059669",
                                }}
                              >
                                {u.view_user_id}
                              </td>
                              <td
                                style={{ padding: "4px 5px", fontWeight: 600 }}
                              >
                                {u.user_name}
                              </td>
                              <td
                                style={{ padding: "4px 5px", color: "#475569" }}
                              >
                                {u.branch_name}
                              </td>
                              <td
                                style={{ padding: "4px 5px", color: "#475569" }}
                              >
                                {u.region_name}
                              </td>
                              <td
                                style={{
                                  padding: "4px 5px",
                                  textAlign: "right",
                                  color: "#059669",
                                  fontWeight: 700,
                                }}
                              >
                                {formatCount(u.admissions)}
                              </td>
                              <td
                                style={{
                                  padding: "4px 5px",
                                  textAlign: "right",
                                }}
                              >
                                {pct}%
                              </td>
                            </tr>
                          );
                        })}

                        {isLastUserChunk && (
                          <tr
                            style={{
                              background: "#ecfdf5",
                              borderTop: "2px solid #059669",
                              fontWeight: 800,
                            }}
                          >
                            <td
                              colSpan={4}
                              style={{ padding: "6px 5px", color: "#064e3b" }}
                            >
                              GRAND TOTAL ({usersList.length} Users)
                            </td>
                            <td
                              style={{
                                padding: "6px 5px",
                                textAlign: "right",
                                color: "#059669",
                              }}
                            >
                              {formatCount(
                                usersList.reduce(
                                  (s, u) => s + (u.admissions || 0),
                                  0,
                                ),
                              )}
                            </td>
                            <td
                              style={{ padding: "6px 5px", textAlign: "right" }}
                            >
                              100.0%
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>,
              );
            });

            // SECTION 5: USER PERFORMANCE LEDGER — DATE-WISE
            const userRowChunks = chunkArray(usersList, 34);
            dateBlocks.forEach((dBlock, dBlockIdx) => {
              userRowChunks.forEach((uChunk, uRowIdx) => {
                const isLastRowChunk = uRowIdx === userRowChunks.length - 1;
                pdfPages.push(
                  <div
                    key={`pdf-usr-dw-${dBlockIdx}-${uRowIdx}`}
                    className="accounts_pdf_page"
                    style={PDF_PAGE_STYLE}
                  >
                    <div>
                      {renderPdfSectionHeader(
                        `USER PERFORMANCE LEDGER — DATE-WISE${
                          dateBlocks.length > 1
                            ? ` (Dates ${dBlockIdx + 1}/${dateBlocks.length})`
                            : ""
                        }`,
                        `Daily Admissions per User (${dBlock[0]?.shortDate || ""} to ${dBlock[dBlock.length - 1]?.shortDate || ""})`,
                        "#0f172a",
                      )}
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: 8.5,
                        }}
                      >
                        <thead>
                          <tr
                            style={{ background: "#0f172a", color: "#ffffff" }}
                          >
                            <th style={{ padding: "5px", textAlign: "left" }}>
                              ID
                            </th>
                            <th style={{ padding: "5px", textAlign: "left" }}>
                              User Name
                            </th>
                            <th style={{ padding: "5px", textAlign: "left" }}>
                              Branch
                            </th>
                            {dBlock.map((d) => (
                              <th
                                key={d.key}
                                style={{
                                  padding: "5px 4px",
                                  textAlign: "right",
                                }}
                              >
                                {d.shortDate}
                              </th>
                            ))}
                            <th style={{ padding: "5px", textAlign: "right" }}>
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {uChunk.map((u, idx) => (
                            <tr
                              key={u.id || idx}
                              style={{
                                background:
                                  idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                                borderBottom: "1px solid #e2e8f0",
                              }}
                            >
                              <td
                                style={{
                                  padding: "4px 5px",
                                  fontWeight: 700,
                                  color: "#059669",
                                }}
                              >
                                {u.view_user_id}
                              </td>
                              <td
                                style={{ padding: "4px 5px", fontWeight: 600 }}
                              >
                                {u.user_name}
                              </td>
                              <td
                                style={{
                                  padding: "4px 5px",
                                  color: "#475569",
                                }}
                              >
                                {u.branch_name}
                              </td>
                              {dBlock.map((d) => {
                                const val =
                                  u.dailyMap?.[d.key]?.admissions || 0;
                                return (
                                  <td
                                    key={d.key}
                                    style={{
                                      padding: "4px 4px",
                                      textAlign: "right",
                                      color: val > 0 ? "#059669" : "#94a3b8",
                                      fontWeight: val > 0 ? 700 : 400,
                                    }}
                                  >
                                    {val > 0 ? formatCount(val) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "4px 5px",
                                  textAlign: "right",
                                  fontWeight: 800,
                                  color: "#047857",
                                }}
                              >
                                {formatCount(u.admissions)}
                              </td>
                            </tr>
                          ))}

                          {isLastRowChunk && (
                            <tr
                              style={{
                                background: "#ecfdf5",
                                borderTop: "2px solid #059669",
                                fontWeight: 800,
                              }}
                            >
                              <td
                                colSpan={3}
                                style={{
                                  padding: "5.5px 5px",
                                  color: "#064e3b",
                                }}
                              >
                                GRAND TOTAL
                              </td>
                              {dBlock.map((d) => {
                                const sumVal = usersList.reduce(
                                  (s, usr) =>
                                    s +
                                    (usr.dailyMap?.[d.key]?.admissions || 0),
                                  0,
                                );
                                return (
                                  <td
                                    key={`pdf-usr-tot-${d.key}`}
                                    style={{
                                      padding: "5.5px 4px",
                                      textAlign: "right",
                                      color: sumVal > 0 ? "#059669" : "#94a3b8",
                                    }}
                                  >
                                    {sumVal > 0 ? formatCount(sumVal) : "–"}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: "5.5px 5px",
                                  textAlign: "right",
                                  color: "#047857",
                                }}
                              >
                                {formatCount(
                                  usersList.reduce(
                                    (s, usr) => s + (usr.admissions || 0),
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

            const totalPages = pdfPages.length;
            return (
              <div ref={pdfTemplateRef}>
                {pdfPages.map((pageEl, idx) =>
                  React.cloneElement(
                    pageEl,
                    {},
                    pageEl.props.children,
                    <div
                      style={{
                        borderTop: "1px solid #e2e8f0",
                        paddingTop: 8,
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 9,
                        color: "#94a3b8",
                      }}
                    >
                      <span>ACTE CRM Admissions Detailed Report</span>
                      <span>
                        Page {idx + 1} of {totalPages}
                      </span>
                    </div>,
                  ),
                )}
              </div>
            );
          })()}
      </div>
    </div>
  );
}
