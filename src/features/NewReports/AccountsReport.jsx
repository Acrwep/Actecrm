import React, { useState, useEffect, useRef, useMemo } from "react";
import "./styles.css";
import {
  Button,
  Col,
  Divider,
  Row,
  Tooltip,
  Skeleton,
  Dropdown,
  Switch,
} from "antd";
import { RedoOutlined } from "@ant-design/icons";
import CommonMuiCustomDatePicker from "../Common/CommonMuiCustomDatePicker";
import {
  getBranches,
  getUsersByTheirRole,
  getAccountsReportsCounts,
} from "../ApiService/action";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";
import {
  FiArrowLeft,
  FiArrowUp,
  FiArrowDown,
  FiDownload,
  FiFileText,
  FiTable,
  FiTrendingUp,
  FiClock,
  FiAlertCircle,
  FiAlertOctagon,
  FiCheckCircle,
} from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import { LuIndianRupee, LuRefreshCw } from "react-icons/lu";
import {
  HiOutlineClipboardDocumentCheck,
  HiOutlineSparkles,
  HiOutlineShieldCheck,
} from "react-icons/hi2";
import { TbReportAnalytics, TbTargetArrow } from "react-icons/tb";
import {
  getCurrentandPreviousweekDate,
  getFormattedDateString,
} from "../Common/Validation";
import { CommonMessage } from "../Common/CommonMessage";
import CommonMultiSelectField from "../Common/CommonMultiSelectField";
import moment from "moment";
import { useSelector } from "react-redux";
import CommonSelectField from "../Common/CommonSelectField";

/**
 * Dedicated Skeleton Loader for Accounts Report
 */
function AccountsReportSkeleton() {
  return (
    <div className="presales_skeleton_wrapper">
      {/* Section 1 Skeleton: Total Sales & Realization (3 Cards) */}
      <div className="presales_section_header" style={{ marginTop: 20 }}>
        <h2 className="presales_section_title">
          <HiOutlineClipboardDocumentCheck
            style={{ color: "#7c3aed" }}
            size={19}
          />{" "}
          Total Sales & Realization
        </h2>
        <span
          className="presales_section_title_badge"
          style={{ background: "#f5f3ff", color: "#7c3aed" }}
        >
          Sales Volume, Collection & Pending Receivables
        </span>
      </div>

      <Row gutter={[16, 16]}>
        {[1, 2, 3].map((i) => (
          <Col xs={24} sm={12} md={8} lg={8} xl={8} key={i}>
            <div className="presales_stat_card">
              <div className="presales_card_top">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <Skeleton.Input
                    active
                    size="small"
                    style={{ width: 90, height: 14 }}
                  />
                  <Skeleton.Input
                    active
                    style={{ width: 110, height: 28, marginTop: 4 }}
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
                  style={{ width: 85, height: 16 }}
                />
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 55, height: 12 }}
                />
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Section 2 Skeleton: Collections & Target Tracking (3 Cards) */}
      <div className="presales_section_header" style={{ marginTop: 28 }}>
        <h2 className="presales_section_title">
          <TbTargetArrow style={{ color: "#059669" }} size={19} /> Collections &
          Target Tracking
        </h2>
        <span
          className="presales_section_title_badge"
          style={{ background: "#ecfdf5", color: "#059669" }}
        >
          Payment Breakdown & ₹3L/Day Target Tracking
        </span>
      </div>

      <Row gutter={[16, 16]}>
        {[1, 2, 3].map((i) => (
          <Col xs={24} sm={12} md={8} lg={8} xl={8} key={i}>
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
                    style={{ width: 110, height: 28, marginTop: 4 }}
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
                  style={{ width: 85, height: 16 }}
                />
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 55, height: 12 }}
                />
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Section 3 Skeleton: Payment Verification & Audit Status (3 Cards) */}
      <div className="presales_section_header" style={{ marginTop: 28 }}>
        <h2 className="presales_section_title">
          <HiOutlineShieldCheck style={{ color: "#7c3aed" }} size={19} />{" "}
          Payment Verification & Audit Status
        </h2>
        <span
          className="presales_section_title_badge"
          style={{ background: "#f5f3ff", color: "#7c3aed" }}
        >
          Verified, Need to Verify & Rejected Collections
        </span>
      </div>

      <Row gutter={[16, 16]}>
        {[1, 2, 3].map((i) => (
          <Col xs={24} sm={12} md={8} lg={8} xl={8} key={i}>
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
                    style={{ width: 110, height: 28, marginTop: 4 }}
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
                  style={{ width: 85, height: 16 }}
                />
                <Skeleton.Input
                  active
                  size="small"
                  style={{ width: 55, height: 12 }}
                />
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default function AccountsReport({
  onBack,
  summaryStartAndEndDate,
  roleIds,
}) {
  const downlineUsers = useSelector((state) => state.downlineusers) || [];
  const regionOptions = useSelector((state) => state.globalregionslist) || [];

  const prevSelectedUserIdRef = useRef("[]");
  const selectedUserIdRef = useRef([]);
  const reportContentRef = useRef(null);

  // Helper to determine role-based region from loginUserDetails
  const getRoleBasedRegionConfig = () => {
    try {
      const getLoginUserDetails = localStorage.getItem("loginUserDetails");
      const convertAsJson = getLoginUserDetails
        ? JSON.parse(getLoginUserDetails)
        : null;
      const userId = convertAsJson?.user_id
        ? String(convertAsJson.user_id).toUpperCase()
        : "";

      if (userId.startsWith("HUB")) {
        return { regionId: 3, disabled: true };
      } else if (userId.startsWith("CHN")) {
        return { regionId: 1, disabled: true };
      } else if (userId.startsWith("BNG")) {
        return { regionId: 2, disabled: true };
      }
    } catch (e) {
      console.error("Error reading loginUserDetails:", e);
    }
    return { regionId: null, disabled: false };
  };

  const roleRegionConfig = getRoleBasedRegionConfig();

  // Filter state
  const [selectedDates, setSelectedDates] = useState([]);
  const [convenienceFeesType, setConvenienceFeesType] = useState("Yes"); // "Yes" or "No"
  const [accountsUsers, setAccountsUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState([]);
  const [selectedRegionId, setSelectedRegionId] = useState(
    roleRegionConfig.regionId,
  );
  const [isRegionDisabled, setIsRegionDisabled] = useState(
    roleRegionConfig.disabled,
  );
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [filterBranchOptions, setFilterBranchOptions] = useState([]);

  // Loading, refresh, and export states
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Backend API Data State (Only fields from API response)
  const [reportData, setReportData] = useState({
    sale_volume: 0,
    gst_amount: 0,
    course_fees: 0,
    collection: 0,
    total_collection: 0,
    new_payment_collection: 0,
    re_payment_collection: 0,
    pending_payment: 0,
    need_to_verify: 0,
    verified: 0,
    rejected: 0,
    admission_total: 0,
  });

  // Synchronize ref with selectedUserId
  useEffect(() => {
    selectedUserIdRef.current = selectedUserId;
  }, [selectedUserId]);

  // Initial Date Setup and Role-Based Region Selection
  useEffect(() => {
    const getLoginUserDetails = localStorage.getItem("loginUserDetails");
    const convertAsJson = getLoginUserDetails
      ? JSON.parse(getLoginUserDetails)
      : null;

    if (summaryStartAndEndDate && summaryStartAndEndDate.length === 2) {
      setSelectedDates(summaryStartAndEndDate);
    } else {
      const dates = getCurrentandPreviousweekDate();
      setSelectedDates(dates);
    }

    const userId = convertAsJson?.user_id
      ? String(convertAsJson.user_id).toUpperCase()
      : "";

    if (userId.startsWith("HUB")) {
      setSelectedRegionId(3);
      setIsRegionDisabled(true);
      getBranchesData(3);
    } else if (userId.startsWith("CHN")) {
      setSelectedRegionId(1);
      setIsRegionDisabled(true);
      getBranchesData(1);
    } else if (userId.startsWith("BNG")) {
      setSelectedRegionId(2);
      setIsRegionDisabled(true);
      getBranchesData(2);
    } else {
      setSelectedRegionId(null);
      setIsRegionDisabled(false);
    }
  }, [summaryStartAndEndDate]);

  // Initial Load when roleIds ready
  useEffect(() => {
    if (roleIds) {
      const roleConfig = getRoleBasedRegionConfig();
      fetchAccountsUsersData({
        startDate: summaryStartAndEndDate?.[0] || selectedDates?.[0],
        endDate: summaryStartAndEndDate?.[1] || selectedDates?.[1],
        regionId: roleConfig.regionId,
        branchId: null,
        convenienceFeesType: "Yes",
      });
    }
  }, [roleIds]);

  const fetchAccountsUsersData = async (overrides = {}) => {
    const regionId =
      overrides.regionId !== undefined ? overrides.regionId : selectedRegionId;
    const branchId =
      overrides.branchId !== undefined ? overrides.branchId : selectedBranchId;
    const startDate =
      overrides.startDate !== undefined
        ? overrides.startDate
        : selectedDates?.[0] || null;
    const endDate =
      overrides.endDate !== undefined
        ? overrides.endDate
        : selectedDates?.[1] || null;
    const convenienceFees =
      overrides.convenienceFeesType !== undefined
        ? overrides.convenienceFeesType
        : convenienceFeesType;

    setIsLoading(true);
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

      fetchAccountsData({
        startDate: startDate,
        endDate: endDate,
        regionId: regionId,
        branchId: branchId,
        user_ids: sale_downlines.map((su) => su.user_id),
        convenienceFeesType: convenienceFees,
      });
    } catch (error) {
      console.log("get accounts users error", error);
      setAccountsUsers([]);
      fetchAccountsData({
        startDate: startDate,
        endDate: endDate,
        regionId: regionId,
        branchId: branchId,
        user_ids: [],
        convenienceFeesType: convenienceFees,
      });
    }
  };

  // Fetch report counts from backend API
  const fetchAccountsData = (overrides = {}) => {
    getAccountsData(
      overrides.startDate !== undefined
        ? overrides.startDate
        : selectedDates?.[0] || null,
      overrides.endDate !== undefined
        ? overrides.endDate
        : selectedDates?.[1] || null,
      overrides.regionId !== undefined ? overrides.regionId : selectedRegionId,
      overrides.branchId !== undefined ? overrides.branchId : selectedBranchId,
      overrides.user_ids !== undefined
        ? overrides.user_ids
        : (selectedUserIdRef.current || selectedUserId).length >= 1
          ? selectedUserIdRef.current || selectedUserId
          : accountsUsers.map((su) => su.user_id),
      overrides.convenienceFeesType !== undefined
        ? overrides.convenienceFeesType
        : convenienceFeesType,
    );
  };

  const getAccountsData = async (
    startDate,
    endDate,
    regionId,
    branchId,
    user_ids,
    convenienceFees = convenienceFeesType,
  ) => {
    setIsLoading(true);
    const payload = {
      start_date: startDate
        ? moment(startDate).format("YYYY-MM-DD")
        : selectedDates?.[0]
          ? moment(selectedDates[0]).format("YYYY-MM-DD")
          : undefined,
      end_date: endDate
        ? moment(endDate).format("YYYY-MM-DD")
        : selectedDates?.[1]
          ? moment(selectedDates[1]).format("YYYY-MM-DD")
          : undefined,
      ...(regionId && { region_id: regionId }),
      ...(branchId && { branch_id: branchId }),
      user_ids: user_ids && user_ids.length >= 1 ? user_ids : [],
      convenience_fees_type: convenienceFees,
    };

    try {
      const response = await getAccountsReportsCounts(payload);
      const apiData =
        response?.data?.data || response?.data?.result || response?.data || {};

      if (apiData) {
        setReportData({
          sale_volume: Number(apiData.sale_volume) || 0,
          gst_amount: Number(apiData.gst_amount) || 0,
          course_fees: Number(apiData.course_fees) || 0,
          collection: Number(apiData.collection) || 0,
          total_collection: Number(apiData.total_collection) || 0,
          new_payment_collection: Number(apiData.new_payment) || 0,
          re_payment_collection: Number(apiData.re_payment) || 0,
          pending_payment: Number(apiData.pending_payment) || 0,
          need_to_verify: Number(apiData.need_to_verify) || 0,
          verified: Number(apiData.verified) || 0,
          rejected: Number(apiData.rejected) || 0,
          admission_total: Number(apiData.admission_total) || 0,
        });
      }
    } catch (error) {
      console.log("get accounts reports error", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.details ||
        "Failed to fetch accounts report counts";
      CommonMessage("error", errorMessage);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const getBranchesData = async (regionId) => {
    const payload = { region_id: regionId };
    try {
      const response = await getBranches(payload);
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
          setSelectedBranchId(branch_data[0]?.id);
        }
      } else {
        setFilterBranchOptions([]);
      }
    } catch (error) {
      setFilterBranchOptions([]);
      console.log("branches error", error);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    const PreviousAndCurrentDate = getCurrentandPreviousweekDate();
    setSelectedDates(PreviousAndCurrentDate);

    const roleConfig = getRoleBasedRegionConfig();
    setSelectedRegionId(roleConfig.regionId);
    setSelectedBranchId(null);
    setConvenienceFeesType("Yes");
    prevSelectedUserIdRef.current = "[]";
    selectedUserIdRef.current = [];
    setSelectedUserId([]);

    if (roleConfig.regionId) {
      getBranchesData(roleConfig.regionId);
    } else {
      setFilterBranchOptions([]);
    }

    fetchAccountsUsersData({
      startDate: PreviousAndCurrentDate[0],
      endDate: PreviousAndCurrentDate[1],
      regionId: roleConfig.regionId,
      branchId: null,
      convenienceFeesType: "Yes",
    });
  };

  const handleSelectUser = async (e) => {
    const value = e.target.value;
    selectedUserIdRef.current = value;
    setSelectedUserId(value);
  };

  const handleSelectUserBlur = async () => {
    const value = selectedUserIdRef.current;
    if (JSON.stringify(value) !== prevSelectedUserIdRef.current) {
      prevSelectedUserIdRef.current = JSON.stringify(value);
      fetchAccountsData({
        user_ids:
          value.length >= 1 ? value : accountsUsers.map((su) => su.user_id),
      });
    }
  };

  const handleConvenienceFeesChange = (newType) => {
    if (newType === convenienceFeesType) return;
    setConvenienceFeesType(newType);
    fetchAccountsData({ convenienceFeesType: newType });
  };

  // ---------------------------------------------------------------------------
  // Derived Analytics Data Model
  // ---------------------------------------------------------------------------
  const DAILY_COLLECTION_TARGET = 300000; // ₹3,00,000 (3L) per day

  const accountsAnalytics = useMemo(() => {
    const saleVolume = Number(reportData.sale_volume) || 0;
    const gstAmount = Number(reportData.gst_amount) || 0;
    const courseFees = Number(reportData.course_fees) || 0;
    const collection = Number(reportData.collection) || 0;
    const totalCollection = Number(reportData.total_collection) || 0;
    const newPaymentCollection = Number(reportData.new_payment_collection) || 0;
    const rePaymentCollection = Number(reportData.re_payment_collection) || 0;
    const pendingPayment = Number(reportData.pending_payment) || 0;
    const needToVerify = Number(reportData.need_to_verify) || 0;
    const verified = Number(reportData.verified) || 0;
    const rejected = Number(reportData.rejected) || 0;
    const admissionTotal = Number(reportData.admission_total) || 0;

    // Inclusive calendar days difference calculation
    const startDate = selectedDates?.[0]
      ? moment(selectedDates[0]).startOf("day")
      : null;
    const endDate = selectedDates?.[1]
      ? moment(selectedDates[1]).startOf("day")
      : null;
    const daysDiff =
      startDate && endDate && startDate.isValid() && endDate.isValid()
        ? Math.max(1, endDate.diff(startDate, "days") + 1)
        : 1;

    // Daily Averages
    const saleVolumeDailyAvg = Math.round(saleVolume / daysDiff);
    const courseFeesDailyAvg = Math.round(courseFees / daysDiff);
    const gstAmountDailyAvg = Math.round(gstAmount / daysDiff);
    const collectionDailyAvg = Math.round(collection / daysDiff);
    const totalCollectionDailyAvg = Math.round(totalCollection / daysDiff);
    const newPaymentCollectionDailyAvg = Math.round(
      newPaymentCollection / daysDiff,
    );
    const rePaymentCollectionDailyAvg = Math.round(
      rePaymentCollection / daysDiff,
    );
    const pendingPaymentDailyAvg = Math.round(pendingPayment / daysDiff);
    const needToVerifyDailyAvg = Math.round(needToVerify / daysDiff);
    const verifiedDailyAvg = Math.round(verified / daysDiff);
    const rejectedDailyAvg = Math.round(rejected / daysDiff);

    // Percentage ratios relative to total sale volume
    const calcRatio = (amount) => {
      if (!saleVolume || saleVolume <= 0) return "0.0%";
      return `${((amount / saleVolume) * 100).toFixed(1)}%`;
    };

    // Sale volume breakups percentages
    const courseFeesPercent =
      saleVolume > 0 ? ((courseFees / saleVolume) * 100).toFixed(1) : "0.0";
    const gstAmountPercent =
      saleVolume > 0 ? ((gstAmount / saleVolume) * 100).toFixed(1) : "0.0";

    // Collection Target (₹3L per day * number of filtered days) Evaluation
    const periodTarget = DAILY_COLLECTION_TARGET * daysDiff;
    const isTargetAchieved = totalCollection >= periodTarget;
    const targetAchievementPercent =
      periodTarget > 0
        ? ((totalCollection / periodTarget) * 100).toFixed(1)
        : "0.0";
    const targetDifference = Math.abs(totalCollection - periodTarget);

    // Verification pool and percentages
    const verificationTotal = verified + needToVerify + rejected;
    const verificationBase =
      verificationTotal > 0
        ? verificationTotal
        : totalCollection > 0
          ? totalCollection
          : saleVolume;

    const verifiedPercent =
      verificationBase > 0
        ? ((verified / verificationBase) * 100).toFixed(1)
        : "0.0";
    const needToVerifyPercent =
      verificationBase > 0
        ? ((needToVerify / verificationBase) * 100).toFixed(1)
        : "0.0";
    const rejectedPercent =
      verificationBase > 0
        ? ((rejected / verificationBase) * 100).toFixed(1)
        : "0.0";

    const collectionRatioNum =
      saleVolume > 0 ? (collection / saleVolume) * 100 : 0;
    const pendingRatioNum =
      saleVolume > 0 ? (pendingPayment / saleVolume) * 100 : 0;
    const verifyRatioNum =
      verificationBase > 0 ? (needToVerify / verificationBase) * 100 : 0;

    return {
      saleVolume,
      gstAmount,
      courseFees,
      collection,
      totalCollection,
      newPaymentCollection,
      rePaymentCollection,
      pendingPayment,
      needToVerify,
      verified,
      rejected,
      admissionTotal,
      daysDiff,
      saleVolumeDailyAvg,
      courseFeesDailyAvg,
      gstAmountDailyAvg,
      collectionDailyAvg,
      totalCollectionDailyAvg,
      newPaymentCollectionDailyAvg,
      rePaymentCollectionDailyAvg,
      pendingPaymentDailyAvg,
      needToVerifyDailyAvg,
      verifiedDailyAvg,
      rejectedDailyAvg,
      courseFeesPercent,
      gstAmountPercent,
      periodTarget,
      isTargetAchieved,
      targetAchievementPercent,
      targetDifference,
      verificationTotal,
      verifiedPercent,
      needToVerifyPercent,
      rejectedPercent,
      salesCollectionRatio: calcRatio(collection),
      collectionRatio: calcRatio(totalCollection),
      newPaymentRatio: calcRatio(newPaymentCollection),
      rePaymentRatio: calcRatio(rePaymentCollection),
      pendingRatio: calcRatio(pendingPayment),
      verifyRatio: `${needToVerifyPercent}%`,
      collectionRatioNum: Math.min(100, Math.max(0, collectionRatioNum)),
      pendingRatioNum: Math.min(100, Math.max(0, pendingRatioNum)),
      verifyRatioNum: Math.min(100, Math.max(0, verifyRatioNum)),
    };
  }, [reportData, selectedDates]);

  // ---------------------------------------------------------------------------
  // PDF Export
  // ---------------------------------------------------------------------------
  const handleDownloadPDF = async () => {
    if (isLoading) {
      CommonMessage("warning", "Please wait for report data to finish loading");
      return;
    }
    if (!reportContentRef.current) return;

    try {
      setIsExporting(true);
      CommonMessage("info", "Preparing Accounts PDF report...");

      // Small delay to allow state and DOM to render export banner
      await new Promise((resolve) => setTimeout(resolve, 250));

      if (document.fonts) {
        await document.fonts.ready;
      }

      const element = reportContentRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
        windowWidth: 1240,
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
      const margin = 10;
      const printWidth = pageWidth - margin * 2; // 190mm
      const printHeight = (canvas.height * printWidth) / canvas.width;

      let heightLeft = printHeight;
      let position = margin;

      pdf.addImage(
        imgData,
        "PNG",
        margin,
        position,
        printWidth,
        printHeight,
        undefined,
        "FAST",
      );
      heightLeft -= pageHeight - margin * 2;

      while (heightLeft > 0) {
        position = heightLeft - printHeight + margin;
        pdf.addPage();
        pdf.addImage(
          imgData,
          "PNG",
          margin,
          position,
          printWidth,
          printHeight,
          undefined,
          "FAST",
        );
        heightLeft -= pageHeight - margin * 2;
      }

      const filename = `Accounts_Report_${getFormattedDateString(selectedDates[0], selectedDates[1])}.pdf`;
      pdf.save(filename);

      CommonMessage("success", "Accounts PDF report downloaded successfully!");
    } catch (error) {
      console.error("PDF Export Error:", error);
      CommonMessage("error", "Failed to generate PDF report");
    } finally {
      setIsExporting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // CSV Export
  // ---------------------------------------------------------------------------
  const handleDownloadCSV = () => {
    try {
      const rows = [];
      rows.push([
        "ACTE CRM — Accounts Analytics & Financial Operations Report",
      ]);
      rows.push([
        "Filter Period:",
        selectedDates?.[0]
          ? `${moment(selectedDates[0]).format("DD/MM/YYYY")} to ${moment(selectedDates[1]).format("DD/MM/YYYY")}`
          : "All Time",
      ]);
      rows.push(["Convenience Fees:", convenienceFeesType]);
      rows.push(["Generated At:", moment().format("YYYY-MM-DD HH:mm:ss")]);
      rows.push([]);

      // 1. Total Sales & Realization
      rows.push(["1. TOTAL SALES & REALIZATION"]);
      rows.push([
        "Metric Name",
        "Raw Amount (₹)",
        "Formatted Amount",
        "Daily Average",
        "Share / Ratio",
      ]);
      rows.push([
        "Sale Volume",
        reportData.sale_volume,
        `₹${Number(reportData.sale_volume).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.saleVolumeDailyAvg).toLocaleString("en-IN")} / day`,
        `${Number(reportData.admission_total || 0).toLocaleString("en-IN")} ${Number(reportData.admission_total) === 1 ? "admission" : "admissions"}`,
      ]);
      rows.push([
        "  - Course Fees (Breakup)",
        reportData.course_fees,
        `₹${Number(reportData.course_fees).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.courseFeesDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.courseFeesPercent}% of Sale Volume`,
      ]);
      rows.push([
        "  - GST Amount 18% (Breakup)",
        reportData.gst_amount,
        `₹${Number(reportData.gst_amount).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.gstAmountDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.gstAmountPercent}% of Sale Volume`,
      ]);
      rows.push([
        "Collection",
        reportData.collection,
        `₹${Number(reportData.collection).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.collectionDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.salesCollectionRatio} of Sale Volume`,
      ]);
      rows.push([
        "Pending Payment",
        reportData.pending_payment,
        `₹${Number(reportData.pending_payment).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.pendingPaymentDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.pendingRatio} of Sale Volume`,
      ]);
      rows.push([]);

      // 2. Collections & Target Performance
      rows.push(["2. COLLECTIONS & TARGET PERFORMANCE"]);
      rows.push([
        "Metric Name",
        "Raw Amount (₹)",
        "Formatted Amount",
        "Daily Average",
        "Share / Target Status",
      ]);
      rows.push([
        "New payment Collection",
        reportData.new_payment_collection,
        `₹${Number(reportData.new_payment_collection).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.newPaymentCollectionDailyAvg).toLocaleString("en-IN")} / day`,
        accountsAnalytics.newPaymentRatio,
      ]);
      rows.push([
        "Re-Payment Collection",
        reportData.re_payment_collection,
        `₹${Number(reportData.re_payment_collection).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.rePaymentCollectionDailyAvg).toLocaleString("en-IN")} / day`,
        accountsAnalytics.rePaymentRatio,
      ]);
      rows.push([
        "Total Collection",
        reportData.total_collection,
        `₹${Number(reportData.total_collection).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.totalCollectionDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.isTargetAchieved ? "Target Achieved" : "Below ₹3L/Day Target"} (${accountsAnalytics.targetAchievementPercent}% of ₹${Number(accountsAnalytics.periodTarget).toLocaleString("en-IN")})`,
      ]);
      rows.push([]);

      // 3. Payment Verification & Audit Status
      rows.push(["3. PAYMENT VERIFICATION & AUDIT STATUS"]);
      rows.push([
        "Metric Name",
        "Raw Amount (₹)",
        "Formatted Amount",
        "Daily Average",
        "Status / Share",
      ]);
      rows.push([
        "Verified Payments",
        reportData.verified,
        `₹${Number(reportData.verified).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.verifiedDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.verifiedPercent}% of Verified Pool`,
      ]);
      rows.push([
        "Need to Verify",
        reportData.need_to_verify,
        `₹${Number(reportData.need_to_verify).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.needToVerifyDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.needToVerifyPercent}% Awaiting Review`,
      ]);
      rows.push([
        "Rejected Payments",
        reportData.rejected,
        `₹${Number(reportData.rejected).toLocaleString("en-IN")}`,
        `₹${Number(accountsAnalytics.rejectedDailyAvg).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.rejectedPercent}% Rejected`,
      ]);
      rows.push([]);

      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Accounts Report");
      const dateStr = dayjs().format("YYYY-MM-DD");
      XLSX.writeFile(workbook, `ACTE_Accounts_Report_${dateStr}.csv`);
      CommonMessage("success", "CSV downloaded successfully!");
    } catch (error) {
      console.error("CSV export error:", error);
      CommonMessage("error", "Failed to generate CSV. Please try again.");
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
              Formatted executive report
            </span>
          </div>
        </div>
      ),
      onClick: handleDownloadPDF,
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
            <span className="presales_export_title">Download as CSV</span>
            <span className="presales_export_desc">
              Spreadsheet data export
            </span>
          </div>
        </div>
      ),
      onClick: handleDownloadCSV,
    },
  ];

  return (
    <div className="presales_report_wrapper">
      {/* ====================================================================
          1. Header Bar (Back button, Title, Subtitle, Download, Refresh)
          ==================================================================== */}
      <div className="presales_header_card">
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

        {/* Right Header Actions */}
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          {/* Download Dropdown */}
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
                  : "Export Report (PDF / CSV)"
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

          {/* Refresh Button */}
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
          2. Filters Row (Date Range, Region, Branch, User)
          ==================================================================== */}
      <Row gutter={[12, 8]} style={{ marginTop: "0px" }}>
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
            {/* Date Picker */}
            <Col flex="1.5 1 0%">
              <CommonMuiCustomDatePicker
                label="Filter by Date"
                width="100%"
                value={selectedDates}
                onDateChange={(dates) => {
                  setSelectedDates(dates);
                  fetchAccountsData({
                    startDate: dates?.[0],
                    endDate: dates?.[1],
                  });
                }}
              />
            </Col>

            {/* Region Select */}
            <Col flex="0.8 1 0%">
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
                    fetchAccountsUsersData({
                      regionId: value,
                      branchId: null,
                    });
                    if (value) {
                      getBranchesData(value);
                    } else {
                      setFilterBranchOptions([]);
                    }
                  }}
                  value={selectedRegionId}
                  disableClearable={isRegionDisabled ? true : false}
                  disabled={isRegionDisabled}
                />
              )}
            </Col>

            {/* Branch Select */}
            <Col flex="0.8 1 0%">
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
                    fetchAccountsUsersData({
                      regionId: selectedRegionId,
                      branchId: value,
                    });
                  }}
                  value={selectedBranchId}
                  disableClearable={false}
                  disabled={selectedRegionId == 3 ? true : false}
                />
              )}
            </Col>

            {/* User Select */}
            <Col flex="1 1 0%">
              {downlineUsers.length < 2 ? null : (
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
              )}
            </Col>
          </Row>
        </Col>
      </Row>

      <Divider className="customer_statusupdate_divider" />

      {/* ====================================================================
          3. Live Content or Skeleton Loader
          ==================================================================== */}
      {isLoading ? (
        <AccountsReportSkeleton />
      ) : (
        <div
          ref={reportContentRef}
          className={`presales_printable_content ${isExporting ? "is_exporting_pdf" : ""}`}
        >
          {/* Dedicated PDF Export Header Banner (Rendered into PDF export) */}
          {isExporting && (
            <div className="presales_pdf_export_banner">
              <div
                className="presales_pdf_banner_top"
                style={{ borderBottom: "0px" }}
              >
                <div>
                  <h1 className="presales_pdf_banner_title">
                    ACTE CRM — Accounts Analytics Report
                  </h1>
                  <p className="presales_pdf_banner_subtitle">
                    Comprehensive financial performance report on sales volume,
                    payment collections, pending receivables, and verification
                    workflows.
                  </p>
                </div>
                <div className="presales_pdf_banner_meta">
                  <div>
                    <strong>Date Period:</strong>{" "}
                    {selectedDates?.[0]
                      ? `${moment(selectedDates[0]).format("DD/MM/YYYY")} to ${moment(selectedDates[1]).format("DD/MM/YYYY")}`
                      : "Current Period"}
                  </div>
                  <div>
                    <strong>Convenience Fees:</strong>{" "}
                    {convenienceFeesType === "Yes" ? "Included" : "Excluded"}
                  </div>
                  <div>
                    <strong>Generated:</strong>{" "}
                    {moment().format("DD MMM YYYY, hh:mm A")}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------
              SECTION 1: Total Sales & Realization (3 Cards)
              ---------------------------------------------------------------- */}
          <div
            className="presales_section_header"
            style={{ marginTop: isExporting ? 20 : 6 }}
          >
            <h2 className="presales_section_title">
              <HiOutlineClipboardDocumentCheck
                style={{ color: "#7c3aed" }}
                size={20}
              />{" "}
              Total Sales & Realization
            </h2>
            <span
              className="presales_section_title_badge"
              style={{ background: "#f5f3ff", color: "#7c3aed" }}
            >
              Sales Volume, Collection & Pending Receivables
            </span>
          </div>

          <Row gutter={[16, 16]}>
            {/* Card 1: Sale Volume */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div
                className="presales_stat_card presales_theme_indigo"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  height: "100%",
                }}
              >
                <div>
                  <div className="presales_card_top">
                    <div>
                      <p className="presales_stat_label">Sale Volume</p>
                      <h3
                        className="presales_stat_value"
                        style={{ color: "#4f46e5" }}
                        title={`₹${Number(reportData.sale_volume).toLocaleString("en-IN")}`}
                      >
                        ₹
                        {Number(reportData.sale_volume).toLocaleString("en-IN")}
                      </h3>
                    </div>
                    <div className="presales_stat_icon_wrapper">
                      <FiTrendingUp size={20} />
                    </div>
                  </div>

                  {/* Sale Volume Breakups: Course Fees & GST Amount */}
                  <div className="accounts_sale_volume_breakup">
                    <div className="accounts_breakup_col">
                      <div className="accounts_breakup_header">
                        <span
                          className="accounts_breakup_dot"
                          style={{ background: "#4f46e5" }}
                        />
                        <span className="accounts_breakup_title">
                          Course Fees
                        </span>
                        <span className="accounts_breakup_pct">
                          {accountsAnalytics.courseFeesPercent}%
                        </span>
                      </div>
                      <p
                        className="accounts_breakup_amount"
                        style={{ color: "#1e293b" }}
                        title={`Course Fees: ₹${Number(reportData.course_fees).toLocaleString("en-IN")} (${accountsAnalytics.courseFeesPercent}% of Sale Volume)`}
                      >
                        ₹
                        {Number(reportData.course_fees).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="accounts_breakup_divider" />

                    <div
                      className="accounts_breakup_col"
                      style={{ textAlign: "right" }}
                    >
                      <div
                        className="accounts_breakup_header"
                        style={{ justifyContent: "flex-end" }}
                      >
                        <span
                          className="accounts_breakup_dot"
                          style={{ background: "#06b6d4" }}
                        />
                        <span className="accounts_breakup_title">
                          GST (18%)
                        </span>
                        <span className="accounts_breakup_pct">
                          {accountsAnalytics.gstAmountPercent}%
                        </span>
                      </div>
                      <p
                        className="accounts_breakup_amount"
                        style={{ color: "#0891b2" }}
                        title={`GST Amount: ₹${Number(reportData.gst_amount).toLocaleString("en-IN")} (${accountsAnalytics.gstAmountPercent}% of Sale Volume)`}
                      >
                        ₹{Number(reportData.gst_amount).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <HiOutlineSparkles size={13} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.saleVolumeDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title={`${Number(reportData.admission_total || 0).toLocaleString("en-IN")} total admissions`}
                  >
                    {Number(reportData.admission_total || 0).toLocaleString(
                      "en-IN",
                    )}{" "}
                    {Number(reportData.admission_total) === 1
                      ? "admission"
                      : "admissions"}
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 2: Collection (Sales Realized) */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div
                className="presales_stat_card presales_theme_emerald"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  height: "100%",
                }}
              >
                <div>
                  <div className="presales_card_top">
                    <div>
                      <p className="presales_stat_label">Collection</p>
                      <h3
                        className="presales_stat_value"
                        style={{ color: "#059669" }}
                        title={`₹${Number(reportData.collection).toLocaleString("en-IN")}`}
                      >
                        ₹{Number(reportData.collection).toLocaleString("en-IN")}
                      </h3>
                    </div>
                    <div className="presales_stat_icon_wrapper">
                      <FaRupeeSign size={20} />
                    </div>
                  </div>

                  {/* Realization Progress Bar */}
                  <div className="accounts_metric_progress_wrap">
                    <div className="accounts_metric_progress_bar">
                      <div
                        className="accounts_metric_progress_fill"
                        style={{
                          width: `${Math.min(100, accountsAnalytics.collectionRatioNum)}%`,
                          background:
                            "linear-gradient(90deg, #10b981 0%, #059669 100%)",
                        }}
                      />
                    </div>
                    <div className="accounts_metric_progress_lbls">
                      <span>
                        Realized: {accountsAnalytics.salesCollectionRatio}
                      </span>
                      <span>
                        {accountsAnalytics.collectionRatioNum.toFixed(1)}% of
                        Sales
                      </span>
                    </div>
                  </div>
                </div>

                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <FiCheckCircle size={12} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.collectionDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title={`${accountsAnalytics.salesCollectionRatio} of Sale Volume`}
                  >
                    {accountsAnalytics.salesCollectionRatio} realized
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 3: Pending Payment */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div
                className="presales_stat_card presales_theme_amber"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  height: "100%",
                }}
              >
                <div>
                  <div className="presales_card_top">
                    <div>
                      <p className="presales_stat_label">Pending Payment</p>
                      <h3
                        className="presales_stat_value"
                        style={{ color: "#d97706" }}
                        title={`₹${Number(reportData.pending_payment).toLocaleString("en-IN")}`}
                      >
                        ₹
                        {Number(reportData.pending_payment).toLocaleString(
                          "en-IN",
                        )}
                      </h3>
                    </div>
                    <div className="presales_stat_icon_wrapper">
                      <FiClock size={20} />
                    </div>
                  </div>

                  {/* Outstanding Progress Bar */}
                  <div className="accounts_metric_progress_wrap">
                    <div className="accounts_metric_progress_bar">
                      <div
                        className="accounts_metric_progress_fill"
                        style={{
                          width: `${Math.min(100, accountsAnalytics.pendingRatioNum)}%`,
                          background:
                            "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)",
                        }}
                      />
                    </div>
                    <div className="accounts_metric_progress_lbls">
                      <span>Outstanding: {accountsAnalytics.pendingRatio}</span>
                      <span>
                        {accountsAnalytics.pendingRatioNum.toFixed(1)}% of Sales
                      </span>
                    </div>
                  </div>
                </div>

                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <FiAlertCircle size={12} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.pendingPaymentDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title={`${accountsAnalytics.pendingRatio} of Sale Volume outstanding`}
                  >
                    {accountsAnalytics.pendingRatio} pending
                  </span>
                </div>
              </div>
            </Col>
          </Row>

          {/* ----------------------------------------------------------------
              SECTION 2: Collections & Target Tracking (3 Cards)
              ---------------------------------------------------------------- */}
          <div className="presales_section_header" style={{ marginTop: 28 }}>
            <h2 className="presales_section_title">
              <TbTargetArrow style={{ color: "#059669" }} size={20} />{" "}
              Collections & Target Tracking
            </h2>
            <span
              className="presales_section_title_badge"
              style={{ background: "#ecfdf5", color: "#059669" }}
            >
              Payment Breakdown & ₹3L/Day Target Tracking
            </span>
          </div>

          <Row gutter={[16, 16]}>
            {/* Card 1: New payment Collection */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div className="presales_stat_card presales_theme_sky">
                <div className="presales_card_top">
                  <div>
                    <p className="presales_stat_label">
                      New payment Collection
                    </p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#0284c7" }}
                      title={`₹${Number(reportData.new_payment_collection).toLocaleString("en-IN")}`}
                    >
                      ₹
                      {Number(reportData.new_payment_collection).toLocaleString(
                        "en-IN",
                      )}
                    </h3>
                  </div>
                  <div className="presales_stat_icon_wrapper">
                    <LuIndianRupee size={20} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <FiCheckCircle size={12} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.newPaymentCollectionDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title={`${accountsAnalytics.newPaymentRatio} of collection`}
                  >
                    {accountsAnalytics.newPaymentRatio} new admissions
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 2: Re-Payment Collection */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div className="presales_stat_card presales_theme_orange">
                <div className="presales_card_top">
                  <div>
                    <p className="presales_stat_label">Re-Payment Collection</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#ea580c" }}
                      title={`₹${Number(reportData.re_payment_collection).toLocaleString("en-IN")}`}
                    >
                      ₹
                      {Number(reportData.re_payment_collection).toLocaleString(
                        "en-IN",
                      )}
                    </h3>
                  </div>
                  <div className="presales_stat_icon_wrapper">
                    <LuRefreshCw size={19} />
                  </div>
                </div>
                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <LuRefreshCw size={12} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.rePaymentCollectionDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title={`${accountsAnalytics.rePaymentRatio} of collection`}
                  >
                    {accountsAnalytics.rePaymentRatio} installments
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 3: Total Collection (with ₹3L Target Achievement Indicator) */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div className="presales_stat_card presales_theme_emerald">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label" style={{ margin: 0 }}>
                      Total Collection
                    </p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#059669", marginTop: 4 }}
                      title={`₹${Number(reportData.total_collection).toLocaleString("en-IN")}`}
                    >
                      ₹
                      {Number(reportData.total_collection).toLocaleString(
                        "en-IN",
                      )}
                    </h3>
                  </div>
                  <div className="presales_stat_icon_wrapper">
                    <FaRupeeSign size={20} />
                  </div>
                </div>

                {/* Daily Target ₹3L/Day Achievement Status */}
                <Tooltip
                  title={`Target: ₹3,00,000/day × ${accountsAnalytics.daysDiff} ${
                    accountsAnalytics.daysDiff === 1 ? "day" : "days"
                  } = ₹${Number(accountsAnalytics.periodTarget).toLocaleString("en-IN")} | ${
                    accountsAnalytics.isTargetAchieved
                      ? `Achieved (+₹${accountsAnalytics.targetDifference.toLocaleString("en-IN")} above target)`
                      : `Short by ₹${accountsAnalytics.targetDifference.toLocaleString("en-IN")}`
                  }`}
                >
                  <div style={{ marginBottom: 4 }}>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "2px 8px",
                        borderRadius: 12,
                        fontSize: "11px",
                        fontWeight: 600,
                        background: accountsAnalytics.isTargetAchieved
                          ? "#ecfdf5"
                          : "#fff1f2",
                        color: accountsAnalytics.isTargetAchieved
                          ? "#059669"
                          : "#e11d48",
                        border: `1px solid ${
                          accountsAnalytics.isTargetAchieved
                            ? "#a7f3d0"
                            : "#fecdd3"
                        }`,
                      }}
                    >
                      {accountsAnalytics.isTargetAchieved ? (
                        <FiArrowUp size={12} />
                      ) : (
                        <FiArrowDown size={12} />
                      )}
                      {accountsAnalytics.isTargetAchieved
                        ? `₹3L/day Target Achieved (${accountsAnalytics.targetAchievementPercent}%)`
                        : `Below ₹3L/day Target (${accountsAnalytics.targetAchievementPercent}%)`}
                    </span>
                  </div>
                </Tooltip>

                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <FiCheckCircle size={12} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.totalCollectionDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title={
                      convenienceFeesType === "Yes"
                        ? "Convenience fees included"
                        : "Convenience fees excluded"
                    }
                  >
                    {convenienceFeesType === "Yes"
                      ? "fees included"
                      : "fees excluded"}
                  </span>
                </div>
              </div>
            </Col>
          </Row>

          {/* ----------------------------------------------------------------
              SECTION 3: Payment Verification & Audit Status (3 Cards)
              ---------------------------------------------------------------- */}
          <div className="presales_section_header" style={{ marginTop: 28 }}>
            <h2 className="presales_section_title">
              <HiOutlineShieldCheck style={{ color: "#7c3aed" }} size={20} />{" "}
              Payment Verification & Audit Status
            </h2>
            <span
              className="presales_section_title_badge"
              style={{ background: "#f5f3ff", color: "#7c3aed" }}
            >
              Verified, Need to Verify & Rejected Collections
            </span>
          </div>

          <Row gutter={[16, 16]}>
            {/* Card 1: Verified Payments */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div className="presales_stat_card presales_theme_emerald">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Verified Payments</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#059669", marginTop: 4 }}
                      title={`₹${Number(reportData.verified).toLocaleString("en-IN")}`}
                    >
                      ₹{Number(reportData.verified).toLocaleString("en-IN")}
                    </h3>
                  </div>
                  <div className="presales_stat_icon_wrapper">
                    <FiCheckCircle size={20} />
                  </div>
                </div>

                {/* Percentage of Verification Pool */}
                <div style={{ marginBottom: 4 }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "2px 8px",
                      borderRadius: 12,
                      fontSize: "11px",
                      fontWeight: 600,
                      background: "#ecfdf5",
                      color: "#059669",
                      border: "1px solid #a7f3d0",
                    }}
                  >
                    <FiCheckCircle size={11} />
                    {accountsAnalytics.verifiedPercent}% Verified & Approved
                  </span>
                </div>

                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <FiCheckCircle size={12} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.verifiedDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title="Approved transactions"
                  >
                    approved & reconciled
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 2: Need to Verify */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div className="presales_stat_card presales_theme_violet">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Need to Verify</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#7c3aed", marginTop: 4 }}
                      title={`₹${Number(reportData.need_to_verify).toLocaleString("en-IN")}`}
                    >
                      ₹
                      {Number(reportData.need_to_verify).toLocaleString(
                        "en-IN",
                      )}
                    </h3>
                  </div>
                  <div className="presales_stat_icon_wrapper">
                    <HiOutlineShieldCheck size={20} />
                  </div>
                </div>

                {/* Percentage of Need to Verify Amount */}
                <div style={{ marginBottom: 4 }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "2px 8px",
                      borderRadius: 12,
                      fontSize: "11px",
                      fontWeight: 600,
                      background: "#f5f3ff",
                      color: "#7c3aed",
                      border: "1px solid #ddd6fe",
                    }}
                  >
                    <FiClock size={11} />
                    {accountsAnalytics.needToVerifyPercent}% Awaiting Review
                  </span>
                </div>

                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <HiOutlineSparkles size={13} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.needToVerifyDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title="Awaiting verification"
                  >
                    pending verification
                  </span>
                </div>
              </div>
            </Col>

            {/* Card 3: Rejected Payments */}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <div className="presales_stat_card presales_theme_rose">
                <div className="presales_card_top" style={{ marginBottom: 8 }}>
                  <div>
                    <p className="presales_stat_label">Rejected Payments</p>
                    <h3
                      className="presales_stat_value"
                      style={{ color: "#e11d48", marginTop: 4 }}
                      title={`₹${Number(reportData.rejected).toLocaleString("en-IN")}`}
                    >
                      ₹{Number(reportData.rejected).toLocaleString("en-IN")}
                    </h3>
                  </div>
                  <div className="presales_stat_icon_wrapper">
                    <FiAlertOctagon size={20} />
                  </div>
                </div>

                {/* Percentage of Rejected Amount */}
                <div style={{ marginBottom: 4 }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "2px 8px",
                      borderRadius: 12,
                      fontSize: "11px",
                      fontWeight: 600,
                      background: "#fff1f2",
                      color: "#e11d48",
                      border: "1px solid #fecdd3",
                    }}
                  >
                    <FiAlertOctagon size={11} />
                    {accountsAnalytics.rejectedPercent}% Rejected
                  </span>
                </div>

                <div className="presales_card_bottom">
                  <span className="presales_badge presales_avg_badge">
                    <FiAlertOctagon size={12} />
                    <span className="presales_avg_label">Daily Avg:</span>
                    <strong className="presales_avg_val">
                      ₹
                      {Number(
                        accountsAnalytics.rejectedDailyAvg,
                      ).toLocaleString("en-IN")}
                    </strong>
                  </span>
                  <span
                    className="presales_stat_subtext"
                    title="Verification rejected"
                  >
                    declined / action required
                  </span>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      )}
    </div>
  );
}
