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

const USER_PROGRESS_BAR_COLOR = "rgb(2, 132, 199)";

const DEFAULT_ACCOUNTS_REGIONS = [
  {
    region: "Bangalore",
    region_id: 2,
    total: "0.00",
    total_customer_count: 0,
    branches: [
      {
        branch_id: 2,
        branch_name: "BTM Layout",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "BNG9001",
            view_user_id: "BNG9001",
            user_name: "Divesh",
            amount: "0.00",
          },
          {
            user_id: "BNG9003",
            view_user_id: "BNG9003",
            user_name: "Ashwini",
            amount: "0.00",
          },
          {
            user_id: "BNG9004",
            view_user_id: "BNG9004",
            user_name: "BTM Bm Open",
            amount: "0.00",
          },
          {
            user_id: "BNG9006",
            view_user_id: "BNG9006",
            user_name: "Sudharshan",
            amount: "0.00",
          },
          {
            user_id: "BNG9013",
            view_user_id: "BNG9013",
            user_name: "Ajay",
            amount: "0.00",
          },
          {
            user_id: "BNG9018",
            view_user_id: "BNG9018",
            user_name: "Faizun Banu",
            amount: "0.00",
          },
        ],
      },
      {
        branch_id: 3,
        branch_name: "Electronic city",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "BNG9007",
            view_user_id: "BNG9007",
            user_name: "Rukshitha",
            amount: "0.00",
          },
          {
            user_id: "BNG9015",
            view_user_id: "BNG9015",
            user_name: "Srinivas",
            amount: "0.00",
          },
          {
            user_id: "BNG9017",
            view_user_id: "BNG9017",
            user_name: "Satheesh Pandian",
            amount: "0.00",
          },
          {
            user_id: "BNG9023",
            view_user_id: "BNG9023",
            user_name: "Revathi",
            amount: "0.00",
          },
          {
            user_id: "BNG9025",
            view_user_id: "BNG9025",
            user_name: "SHANTHNU",
            amount: "0.00",
          },
        ],
      },
      {
        branch_id: 4,
        branch_name: "Marathahalli",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "BNG9005",
            view_user_id: "BNG9005",
            user_name: "Rasheetha",
            amount: "0.00",
          },
          {
            user_id: "BNG9009",
            view_user_id: "BNG9009",
            user_name: "Meherriya Dholi",
            amount: "0.00",
          },
          {
            user_id: "BNG9010",
            view_user_id: "BNG9010",
            user_name: "Kavin",
            amount: "0.00",
          },
          {
            user_id: "BNG9011",
            view_user_id: "BNG9011",
            user_name: "Sampath",
            amount: "0.00",
          },
        ],
      },
      {
        branch_id: 14,
        branch_name: "Rajaji Nagar",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "BNG9008",
            view_user_id: "BNG9008",
            user_name: "Suma Sunderraj",
            amount: "0.00",
          },
          {
            user_id: "BNG9012",
            view_user_id: "BNG9012",
            user_name: "Mala Varadhan",
            amount: "0.00",
          },
          {
            user_id: "BNG9016",
            view_user_id: "BNG9016",
            user_name: "Maria",
            amount: "0.00",
          },
          {
            user_id: "BNG9019",
            view_user_id: "BNG9019",
            user_name: "RAJ - Open",
            amount: "0.00",
          },
          {
            user_id: "BNG9022",
            view_user_id: "BNG9022",
            user_name: "RJN - HR ",
            amount: "0.00",
          },
        ],
      },
      {
        branch_id: 16,
        branch_name: "Kalyan Nagar",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "BNG9026",
            view_user_id: "BNG9026",
            user_name: "Praveena",
            amount: "0.00",
          },
          {
            user_id: "BNG9027",
            view_user_id: "BNG9027",
            user_name: "Mohammed Simaal",
            amount: "0.00",
          },
          {
            user_id: "BNG9028",
            view_user_id: "BNG9028",
            user_name: "PAUL FINNY",
            amount: "0.00",
          },
          {
            user_id: "BNG9029",
            view_user_id: "BNG9029",
            user_name: "Sreenidhi",
            amount: "0.00",
          },
          {
            user_id: "BNG9030",
            view_user_id: "BNG9030",
            user_name: "Harshitha ",
            amount: "0.00",
          },
        ],
      },
    ],
  },
  {
    region: "Chennai",
    region_id: 1,
    total: "0.00",
    total_customer_count: 0,
    branches: [
      {
        branch_id: 1,
        branch_name: "Anna Nagar",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "CHN7006",
            view_user_id: "CHN7006",
            user_name: "RSM - 2",
            amount: "0.00",
          },
          {
            user_id: "CHN7007",
            view_user_id: "CHN7007",
            user_name: "Asra Banu",
            amount: "0.00",
          },
          {
            user_id: "CHN7012",
            view_user_id: "CHN7012",
            user_name: "Yogalakshmi",
            amount: "0.00",
          },
          {
            user_id: "CHN7013",
            view_user_id: "CHN7013",
            user_name: "MRUDULLA",
            amount: "0.00",
          },
          {
            user_id: "CHN7017",
            view_user_id: "CHN7017",
            user_name: "Abinash",
            amount: "0.00",
          },
          {
            user_id: "CHN7018",
            view_user_id: "CHN7018",
            user_name: "Vinoth",
            amount: "0.00",
          },
        ],
      },
      {
        branch_id: 5,
        branch_name: "OMR",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "CHN7009",
            view_user_id: "CHN7009",
            user_name: "Manikandan T",
            amount: "0.00",
          },
          {
            user_id: "CHN7010",
            view_user_id: "CHN7010",
            user_name: "Nandha Kumar",
            amount: "0.00",
          },
          {
            user_id: "CHN7014",
            view_user_id: "CHN7014",
            user_name: "Manikandan T",
            amount: "0.00",
          },
          {
            user_id: "CHN7015",
            view_user_id: "CHN7015",
            user_name: "Vishnuvardhan",
            amount: "0.00",
          },
          {
            user_id: "CHN7016",
            view_user_id: "CHN7016",
            user_name: "Sai Lingam",
            amount: "0.00",
          },
          {
            user_id: "CHN7021",
            view_user_id: "CHN7021",
            user_name: "Rithika",
            amount: "0.00",
          },
        ],
      },
      {
        branch_id: 8,
        branch_name: "Velachery",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "CHN7002",
            view_user_id: "CHN7002",
            user_name: "Richard",
            amount: "0.00",
          },
          {
            user_id: "CHN7003",
            view_user_id: "CHN7003",
            user_name: "Priya",
            amount: "0.00",
          },
          {
            user_id: "CHN7004",
            view_user_id: "CHN7004",
            user_name: "Vignesh",
            amount: "0.00",
          },
          {
            user_id: "CHN7005",
            view_user_id: "CHN7005",
            user_name: "Prashanth",
            amount: "0.00",
          },
          {
            user_id: "CHN7008",
            view_user_id: "CHN7008",
            user_name: "Vlcy RA Open",
            amount: "0.00",
          },
          {
            user_id: "CHN7019",
            view_user_id: "CHN7019",
            user_name: "Logesh",
            amount: "0.00",
          },
        ],
      },
    ],
  },
  {
    region: "Hub",
    region_id: 3,
    total: "0.00",
    total_customer_count: 0,
    branches: [
      {
        branch_id: 10,
        branch_name: "Virtual",
        total: "0.00",
        customer_count: 0,
        users: [
          {
            user_id: "HUB8001",
            view_user_id: "HUB8001",
            user_name: "ASIRDASS ISAAC",
            amount: "0.00",
          },
          {
            user_id: "HUB8003",
            view_user_id: "HUB8003",
            user_name: "Kalki",
            amount: "0.00",
          },
          {
            user_id: "HUB8004",
            view_user_id: "HUB8004",
            user_name: "Kaviya",
            amount: "0.00",
          },
          {
            user_id: "HUB8005",
            view_user_id: "HUB8005",
            user_name: "Dharshini",
            amount: "0.00",
          },
          {
            user_id: "HUB8006",
            view_user_id: "HUB8006",
            user_name: "Pooja",
            amount: "0.00",
          },
          {
            user_id: "HUB8007",
            view_user_id: "HUB8007",
            user_name: "Kaviya K",
            amount: "0.00",
          },
          {
            user_id: "HUB8008",
            view_user_id: "HUB8008",
            user_name: "Vinthiya",
            amount: "0.00",
          },
          {
            user_id: "HUB8009",
            view_user_id: "HUB8009",
            user_name: "Mahavishnu",
            amount: "0.00",
          },
          {
            user_id: "HUB8010",
            view_user_id: "HUB8010",
            user_name: "Sathish",
            amount: "0.00",
          },
          {
            user_id: "HUB8011",
            view_user_id: "HUB8011",
            user_name: "Sanjitha",
            amount: "0.00",
          },
          {
            user_id: "HUB8012",
            view_user_id: "HUB8012",
            user_name: "Shanthini",
            amount: "0.00",
          },
          {
            user_id: "HUB8013",
            view_user_id: "HUB8013",
            user_name: "Suruthi",
            amount: "0.00",
          },
          {
            user_id: "HUB8014",
            view_user_id: "HUB8014",
            user_name: "Dharshini",
            amount: "0.00",
          },
          {
            user_id: "HUB8015",
            view_user_id: "HUB8015",
            user_name: "Vignesh",
            amount: "0.00",
          },
          {
            user_id: "HUB8016",
            view_user_id: "HUB8016",
            user_name: "HUB SE Open",
            amount: "0.00",
          },
          {
            user_id: "HUB8017",
            view_user_id: "HUB8017",
            user_name: "Yamuna ",
            amount: "0.00",
          },
          {
            user_id: "HUB8018",
            view_user_id: "HUB8018",
            user_name: "Logeshwari",
            amount: "0.00",
          },
          {
            user_id: "HUB8019",
            view_user_id: "HUB8019",
            user_name: "HUB - SE",
            amount: "0.00",
          },
        ],
      },
    ],
  },
];

/**
 * Skeleton Loader for an individual Accounts Regional Distribution Funnel Section
 */
function AccountsRegionalSectionSkeleton({
  title,
  icon,
  badgeBg = "#f5f3ff",
  badgeColor = "#7c3aed",
  marginTop = 28,
}) {
  return (
    <>
      <div className="presales_section_header" style={{ marginTop }}>
        <h2 className="presales_section_title">
          {icon} {title}
        </h2>
        <span
          className="presales_section_title_badge"
          style={{ background: badgeBg, color: badgeColor }}
        >
          Overall & Regional Divisions
        </span>
      </div>

      <div className="presales_funnel_container">
        <Row gutter={[16, 16]}>
          {[1, 2, 3, 4].map((i) => (
            <Col xs={24} sm={12} lg={6} key={i}>
              <div
                className="presales_funnel_step"
                style={{
                  height: 310,
                  padding: "14px 12px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  className="presales_funnel_step_header"
                  style={{ flexShrink: 0 }}
                >
                  <Skeleton.Input
                    active
                    size="small"
                    style={{ width: "70%", height: 13 }}
                  />
                  <div
                    className="presales_funnel_count_row"
                    style={{ marginTop: 6 }}
                  >
                    <Skeleton.Input active style={{ width: 60, height: 22 }} />
                    <Skeleton.Input
                      active
                      size="small"
                      style={{ width: i === 1 ? 36 : 75, height: 12 }}
                    />
                  </div>
                </div>

                <div
                  className="presales_funnel_subitems"
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflow: "hidden",
                    marginTop: 8,
                    borderTop: "1px solid #eef2f6",
                  }}
                >
                  {[1, 2, 3, 4, 5].map((u) => (
                    <div
                      className="presales_funnel_subitem"
                      key={u}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        padding: "5px 8px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "100%",
                        }}
                      >
                        <span className="presales_funnel_subitem_name">
                          <Skeleton.Input
                            active
                            size="small"
                            style={{ width: 14, height: 12, marginRight: 2 }}
                          />
                          <Skeleton.Input
                            active
                            size="small"
                            style={{ width: 100, height: 12 }}
                          />
                        </span>
                        <Skeleton.Input
                          active
                          size="small"
                          style={{ width: 28, height: 12 }}
                        />
                      </div>
                      <Skeleton.Input
                        active
                        size="small"
                        style={{ width: "100%", height: 3, borderRadius: 999 }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </>
  );
}

/**
 * Dedicated Skeleton Loader for Accounts Report
 */
function AccountsReportSkeleton() {
  const SKELETON_SECTIONS = [
    {
      title: "Sale Volume Summary & Regional Distribution",
      icon: <FiTrendingUp style={{ color: "#4f46e5" }} size={19} />,
      badgeBg: "#f5f3ff",
      badgeColor: "#4f46e5",
    },
    {
      title: "Collection Summary & Regional Distribution",
      icon: <FaRupeeSign style={{ color: "#059669" }} size={18} />,
      badgeBg: "#ecfdf5",
      badgeColor: "#059669",
    },
    {
      title: "Pending Payment Summary & Regional Distribution",
      icon: <FiClock style={{ color: "#dc2626" }} size={19} />,
      badgeBg: "#fef2f2",
      badgeColor: "#dc2626",
    },
  ];

  return (
    <div className="presales_skeleton_wrapper">
      {SKELETON_SECTIONS.map((sec, idx) => (
        <AccountsRegionalSectionSkeleton
          key={idx}
          title={sec.title}
          icon={sec.icon}
          badgeBg={sec.badgeBg}
          badgeColor={sec.badgeColor}
          marginTop={idx === 0 ? 20 : 28}
        />
      ))}

      {/* Section 7 Skeleton: Payment Verification & Audit Status (3 Cards) */}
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

/**
 * Reusable Funnel Section Component for Accounts Regional Distribution
 * Matches the AdmissionReport "Admission Summary & Regional Distribution" layout.
 */
function AccountsRegionalSection({
  title,
  icon,
  badgeText,
  badgeStyle,
  cards,
  themeColor = "#0284c7",
  marginTop = 28,
}) {
  return (
    <>
      <div className="presales_section_header" style={{ marginTop }}>
        <h2 className="presales_section_title">
          {icon} {title}
        </h2>
        <span className="presales_section_title_badge" style={badgeStyle}>
          {badgeText}
        </span>
      </div>

      <div className="presales_funnel_container">
        <Row gutter={[16, 16]}>
          {cards.map((card) => {
            const maxCount = card.users?.[0]?.count || 1;
            const cardColor = card.color || themeColor;
            const barFillColor =
              themeColor || cardColor || USER_PROGRESS_BAR_COLOR;
            const hasSaleVolumeMeta = card.customerCount !== undefined;

            return (
              <Col xs={24} sm={12} lg={6} key={card.id}>
                <div
                  className="presales_funnel_step"
                  style={{
                    height: hasSaleVolumeMeta ? 335 : 310,
                    minHeight: hasSaleVolumeMeta ? 335 : 310,
                    padding: "14px 12px",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div
                    className="presales_funnel_step_header"
                    style={{ flexShrink: 0 }}
                  >
                    <p
                      className="presales_funnel_step_label"
                      title={card.title}
                    >
                      {card.title}
                    </p>
                    <div className="presales_funnel_count_row">
                      <span className="presales_funnel_step_count">
                        {card.totalFormatted !== undefined
                          ? card.totalFormatted
                          : card.totalAmount > 0
                            ? `₹${Math.round(Number(card.totalAmount)).toLocaleString("en-IN")}`
                            : "0"}
                      </span>
                      {card.id.startsWith("overall") ? (
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: 600,
                            color: "#64748b",
                            textTransform: "uppercase",
                            letterSpacing: "0.3px",
                          }}
                        >
                          TOTAL
                        </span>
                      ) : (
                        <span
                          className="presales_funnel_step_rate"
                          style={{
                            color: themeColor || cardColor,
                            fontWeight: 700,
                            fontSize: "10.5px",
                          }}
                        >
                          {card.rateLabel}
                        </span>
                      )}
                    </div>

                    {/* Sale Volume Average & Customer Count Row */}
                    {hasSaleVolumeMeta && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginTop: 6,
                          paddingTop: 5,
                          borderTop: "1px dashed #e2e8f0",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            background: "#f5f3ff",
                            color: "#4f46e5",
                            fontWeight: 600,
                            fontSize: "10.5px",
                            padding: "2px 7px",
                            borderRadius: "12px",
                            border: "1px solid #ede9fe",
                          }}
                          title={`Average per customer: ₹${Math.round(Number(card.avgAmount || 0)).toLocaleString("en-IN")}`}
                        >
                          <HiOutlineSparkles
                            size={11}
                            style={{ color: "#7c3aed" }}
                          />
                          <span>
                            Avg: ₹
                            {Math.round(
                              Number(card.avgAmount || 0),
                            ).toLocaleString("en-IN")}
                          </span>
                        </span>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 600,
                            color: "#64748b",
                          }}
                          title={`Total Customer Count: ${card.customerCount}`}
                        >
                          {Number(card.customerCount || 0).toLocaleString(
                            "en-IN",
                          )}{" "}
                          customers
                        </span>
                      </div>
                    )}
                  </div>

                  <div
                    className="presales_funnel_subitems admission_subitems_scroll"
                    style={{
                      flex: 1,
                      minHeight: 0,
                      overflowY: "auto",
                      paddingRight: 4,
                      marginTop: 8,
                      borderTop: "1px solid #eef2f6",
                    }}
                  >
                    {!card.users || card.users.length === 0 ? (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "24px 8px",
                          fontSize: "11px",
                          color: "#94a3b8",
                        }}
                      >
                        No user records
                      </div>
                    ) : (
                      card.users.map((user, idx) => {
                        const percentOfMax = Math.min(
                          100,
                          maxCount > 0
                            ? Math.round((user.count / maxCount) * 100)
                            : 0,
                        );

                        return (
                          <div
                            key={user.id || idx}
                            className="presales_funnel_subitem"
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 4,
                              padding: "5px 8px",
                            }}
                            title={`${user.name}: ${
                              user.count > 0
                                ? `₹${Math.round(Number(user.count)).toLocaleString("en-IN")}`
                                : "0"
                            }`}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%",
                              }}
                            >
                              <span className="presales_funnel_subitem_name">
                                <span
                                  className="presales_subitem_sno"
                                  style={{
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    color: "#64748b",
                                    minWidth: 10,
                                    flexShrink: 0,
                                    lineHeight: "14px",
                                  }}
                                >
                                  {idx + 1}.
                                </span>
                                <span className="presales_subitem_text">
                                  {user.name}
                                </span>
                              </span>
                              <span className="presales_funnel_subitem_count">
                                {user.count > 0
                                  ? `₹${Math.round(Number(user.count)).toLocaleString("en-IN")}`
                                  : "0"}
                              </span>
                            </div>

                            {/* Progress Bar Track & Fill */}
                            <div
                              style={{
                                height: 3,
                                background: "#f1f5f9",
                                borderRadius: 999,
                                overflow: "hidden",
                                width: "100%",
                              }}
                            >
                              <div
                                style={{
                                  height: "100%",
                                  width: `${percentOfMax}%`,
                                  background: barFillColor,
                                  borderRadius: 999,
                                  transition: "width 0.3s ease",
                                }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </Col>
            );
          })}
        </Row>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Dedicated High-Resolution Multi-Page PDF Export Template
// Strictly isolated from on-screen UI: rendered off-screen for html2canvas
// High-readability tabular PDF format without cards (100% Tabular & Paginated)
// ---------------------------------------------------------------------------
function AccountsPdfExportTemplate({
  reportData,
  accountsAnalytics,
  selectedDates,
  convenienceFeesType,
  selectedRegionId,
  selectedBranchId,
  regionOptions = [],
  filterBranchOptions = [],
  ACCOUNTS_SECTIONS_CONFIG = [],
  buildRegionalCardsData,
}) {
  const dateRangeText = selectedDates?.[0]
    ? `${moment(selectedDates[0]).format("DD/MM/YYYY")} to ${moment(selectedDates[1]).format("DD/MM/YYYY")}`
    : "Current Period";

  let filterBadgeText = "All Regions & Hub";
  if (selectedRegionId) {
    const regObj = regionOptions.find(
      (r) =>
        String(r.value || r.region_id || r.id) === String(selectedRegionId),
    );
    const regLabel =
      regObj?.label ||
      regObj?.region ||
      (selectedRegionId == 3 ? "Hub" : `Region ${selectedRegionId}`);
    if (selectedBranchId) {
      const brObj = filterBranchOptions.find(
        (b) =>
          String(b.value || b.branch_id || b.id) === String(selectedBranchId),
      );
      const brLabel =
        brObj?.label || brObj?.branch_name || `Branch ${selectedBranchId}`;
      filterBadgeText = `${regLabel} › ${brLabel}`;
    } else {
      filterBadgeText = `Region: ${regLabel}`;
    }
  }

  // Pre-generate cards for all 6 sections (matching screen logic)
  const sectionsData = ACCOUNTS_SECTIONS_CONFIG.map((sec) => {
    const isSelectedRegHub =
      selectedRegionId == 3 ||
      String(selectedRegionId).toLowerCase() === "hub";
    const sectionTitle =
      selectedBranchId && !isSelectedRegHub
        ? `${sec.title} Summary`
        : selectedRegionId
          ? isSelectedRegHub
            ? `${sec.title} Summary & Regional Distribution`
            : `Branch-Wise ${sec.title} Summary`
          : `${sec.title} Summary & Regional Distribution`;
    const badgeText =
      selectedBranchId && !isSelectedRegHub
        ? "Region & Branch Divisions"
        : selectedRegionId
          ? isSelectedRegHub
            ? "Overall & Regional Divisions"
            : "Overall & Branch Divisions"
          : "Overall & Regional Divisions";

    const cards = buildRegionalCardsData(
      sec.metricKey,
      sec.totalAmount,
      sec.themeColor,
      sec.newKey,
    );
    return {
      ...sec,
      sectionTitle,
      badgeText,
      cards,
    };
  });

  // ---------------------------------------------------------------------------
  // Build Master Consolidated Counsellor Matrix across all 6 metrics
  // ---------------------------------------------------------------------------
  const getRegionName = (name, id) => {
    const code = String(id || name || "").toUpperCase();
    if (code.includes("HUB")) return "Hub";
    if (code.includes("CHN")) return "Chennai";
    if (code.includes("BNG")) return "Bangalore";
    return "Branch";
  };

  const masterUsersMap = {};
  sectionsData.forEach((sec) => {
    const mKey = sec.metricKey;
    const overallCard =
      sec.cards?.find((c) => c.id.startsWith("overall")) || sec.cards?.[0];
    (overallCard?.users || []).forEach((u) => {
      const key = u.id || u.name;
      if (!masterUsersMap[key]) {
        masterUsersMap[key] = {
          id: key,
          name: u.name,
          regionName: getRegionName(u.name, u.id),
          sale_volume: 0,
          collection: 0,
          pending_payment: 0,
          new_payment: 0,
          re_payment: 0,
          total_collection: 0,
        };
      }
      masterUsersMap[key][mKey] = Math.round(Number(u.count || 0));
    });
  });

  const masterUsersList = Object.values(masterUsersMap).sort(
    (a, b) =>
      (b.total_collection || b.sale_volume || 0) -
      (a.total_collection || a.sale_volume || 0),
  );

  const MASTER_USERS_PER_PAGE = 35;
  const masterPageChunks = [];
  for (let i = 0; i < masterUsersList.length; i += MASTER_USERS_PER_PAGE) {
    masterPageChunks.push(masterUsersList.slice(i, i + MASTER_USERS_PER_PAGE));
  }
  if (masterPageChunks.length === 0) {
    masterPageChunks.push([]);
  }

  const totalSaleVolume = masterUsersList.reduce(
    (sum, u) => sum + (u.sale_volume || 0),
    0,
  );
  const totalCollection = masterUsersList.reduce(
    (sum, u) => sum + (u.collection || 0),
    0,
  );
  const totalPending = masterUsersList.reduce(
    (sum, u) => sum + (u.pending_payment || 0),
    0,
  );
  const totalNewPayment = masterUsersList.reduce(
    (sum, u) => sum + (u.new_payment || 0),
    0,
  );
  const totalRePayment = masterUsersList.reduce(
    (sum, u) => sum + (u.re_payment || 0),
    0,
  );
  const totalCollectionSum = masterUsersList.reduce(
    (sum, u) => sum + (u.total_collection || 0),
    0,
  );

  const totalPages = 6 + masterPageChunks.length;

  const PAGE_STYLE = {
    width: "1120px",
    height: "1584px",
    minHeight: "1584px",
    maxHeight: "1584px",
    overflow: "hidden",
    padding: "26px 32px",
    boxSizing: "border-box",
    background: "#ffffff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    color: "#1e293b",
  };

  const renderPdfHeader = (subtitle, pageNumber) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        paddingBottom: "10px",
        borderBottom: "2px solid #7c3aed",
        marginBottom: "14px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          ₹
        </div>
        <div>
          <div
            style={{
              fontSize: "17px",
              fontWeight: "800",
              color: "#0f172a",
              letterSpacing: "-0.2px",
            }}
          >
            ACTE CRM — Accounts Financial Report
          </div>
          <div
            style={{
              fontSize: "11px",
              color: "#64748b",
              marginTop: "1px",
              fontWeight: "600",
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "4px",
        }}
      >
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <span
            style={{
              fontSize: "10px",
              background: "#f1f5f9",
              padding: "2px 8px",
              borderRadius: "5px",
              color: "#334155",
              fontWeight: "600",
            }}
          >
            Filter by Date: {dateRangeText}
          </span>
          <span
            style={{
              fontSize: "10px",
              background:
                convenienceFeesType === "Yes" ? "#ecfdf5" : "#fff1f2",
              color: convenienceFeesType === "Yes" ? "#059669" : "#e11d48",
              padding: "2px 8px",
              borderRadius: "5px",
              fontWeight: "600",
            }}
          >
            {convenienceFeesType === "Yes"
              ? "Include Conv.Fees"
              : "Exclude Conv.Fees"}
          </span>
          <span
            style={{
              fontSize: "10px",
              background: "#ede9fe",
              color: "#6d28d9",
              padding: "2px 8px",
              borderRadius: "5px",
              fontWeight: "600",
            }}
          >
            {filterBadgeText}
          </span>
        </div>
        <div style={{ fontSize: "9.5px", color: "#94a3b8" }}>
          Generated: {moment().format("DD MMM YYYY, hh:mm A")} • Page {pageNumber} of {totalPages}
        </div>
      </div>
    </div>
  );

  const renderPdfFooter = (pageNumber) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: "8px",
        borderTop: "1px solid #e2e8f0",
        marginTop: "auto",
        fontSize: "9.5px",
        color: "#94a3b8",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <span
          style={{
            display: "inline-block",
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            background: "#10b981",
          }}
        />
        <span>
          ACTE CRM Financial Intelligence System • Confidential — For Internal Management Use Only
        </span>
      </div>
      <div style={{ fontWeight: "700", color: "#64748b" }}>
        Page {pageNumber} of {totalPages}
      </div>
    </div>
  );

  const renderSectionPage = (sec, pageNum, extraContent = null) => {
    const cards = sec.cards || [];
    const isSecSaleVolume = sec.metricKey === "sale_volume";

    const summaryRows = cards.map((card) => {
      const isOverall = card.id.startsWith("overall");
      const topUser = card.users?.[0] || null;
      return {
        id: card.id,
        title: card.title,
        amount: card.totalAmount,
        rateLabel: card.rateLabel,
        isOverall,
        customerCount: card.customerCount,
        avgAmount: card.avgAmount,
        topUser,
      };
    });

    const regionalColumns =
      cards.length > 1 && cards[0].id.startsWith("overall")
        ? cards.slice(1)
        : cards;

    const gridColumnsStyle =
      regionalColumns.length === 2
        ? "repeat(2, 1fr)"
        : regionalColumns.length === 3
          ? "repeat(3, 1fr)"
          : regionalColumns.length === 4
            ? "repeat(4, 1fr)"
            : "repeat(3, 1fr)";

    return (
      <div className="accounts-pdf-page" style={PAGE_STYLE}>
        <div>
          {renderPdfHeader(`Section ${pageNum}: ${sec.sectionTitle}`, pageNum)}

          {/* Section Title Banner */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderLeft: `5px solid ${sec.themeColor}`,
              borderRadius: "6px",
              padding: "7px 12px",
              marginBottom: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "22px",
                  height: "22px",
                  borderRadius: "5px",
                  background: sec.badgeBg,
                  color: sec.badgeColor,
                  fontWeight: "bold",
                }}
              >
                {sec.icon}
              </span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: "800",
                  color: "#0f172a",
                }}
              >
                {sec.sectionTitle}
              </span>
            </div>
            <span
              style={{
                fontSize: "10px",
                fontWeight: "700",
                padding: "3px 9px",
                borderRadius: "10px",
                background: sec.badgeBg,
                color: sec.badgeColor,
              }}
            >
              {sec.badgeText}
            </span>
          </div>

          {/* Table 1: Regional & Division Summary Table */}
          <div
            style={{
              marginBottom: "14px",
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                background: "#f1f5f9",
                padding: "5px 10px",
                borderBottom: "1px solid #e2e8f0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  color: "#334155",
                  textTransform: "uppercase",
                  letterSpacing: "0.3px",
                }}
              >
                Executive Summary — Regional Totals & Distribution
              </span>
              <span
                style={{
                  fontSize: "9.5px",
                  fontWeight: "600",
                  color: "#64748b",
                }}
              >
                {summaryRows.length} Divisions / Cards
              </span>
            </div>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                background: "#ffffff",
              }}
            >
              <thead>
                <tr
                  style={{
                    background: "#f8fafc",
                    borderBottom: `2px solid ${sec.themeColor}`,
                  }}
                >
                  <th
                    style={{
                      textAlign: "left",
                      padding: "5px 8px",
                      fontSize: "9.5px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    DIVISION / REGION
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9.5px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    TOTAL AMOUNT
                  </th>
                  <th
                    style={{
                      textAlign: "center",
                      padding: "5px 8px",
                      fontSize: "9.5px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    SHARE / RATE
                  </th>
                  {isSecSaleVolume && (
                    <>
                      <th
                        style={{
                          textAlign: "center",
                          padding: "5px 8px",
                          fontSize: "9.5px",
                          fontWeight: "700",
                          color: "#475569",
                        }}
                      >
                        CUSTOMERS
                      </th>
                      <th
                        style={{
                          textAlign: "right",
                          padding: "5px 8px",
                          fontSize: "9.5px",
                          fontWeight: "700",
                          color: "#475569",
                        }}
                      >
                        AVG / CUSTOMER
                      </th>
                    </>
                  )}
                  <th
                    style={{
                      textAlign: "left",
                      padding: "5px 8px",
                      fontSize: "9.5px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    TOP PERFORMER
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9.5px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    TOP AMOUNT
                  </th>
                </tr>
              </thead>
              <tbody>
                {summaryRows.map((row, rIdx) => (
                  <tr
                    key={row.id || rIdx}
                    style={{
                      background:
                        rIdx === 0 && row.isOverall
                          ? "#faf5ff"
                          : rIdx % 2 === 0
                            ? "#ffffff"
                            : "#f8fafc",
                      borderBottom: "1px solid #f1f5f9",
                    }}
                  >
                    <td
                      style={{
                        padding: "5px 8px",
                        fontSize: "9.5px",
                        fontWeight: row.isOverall ? "800" : "600",
                        color: row.isOverall ? "#5b21b6" : "#0f172a",
                      }}
                    >
                      {row.title}
                    </td>
                    <td
                      style={{
                        padding: "5px 8px",
                        fontSize: "10px",
                        fontWeight: "800",
                        color: row.isOverall ? sec.themeColor : "#0f172a",
                        textAlign: "right",
                      }}
                    >
                      ₹{Math.round(Number(row.amount || 0)).toLocaleString("en-IN")}
                    </td>
                    <td
                      style={{
                        padding: "5px 8px",
                        fontSize: "9.5px",
                        fontWeight: "600",
                        color: "#475569",
                        textAlign: "center",
                      }}
                    >
                      {row.rateLabel}
                    </td>
                    {isSecSaleVolume && (
                      <>
                        <td
                          style={{
                            padding: "5px 8px",
                            fontSize: "9.5px",
                            color: "#475569",
                            textAlign: "center",
                          }}
                        >
                          {row.customerCount !== undefined
                            ? `${Number(row.customerCount).toLocaleString("en-IN")} cust`
                            : "-"}
                        </td>
                        <td
                          style={{
                            padding: "5px 8px",
                            fontSize: "9.5px",
                            color: "#475569",
                            textAlign: "right",
                          }}
                        >
                          {row.avgAmount !== undefined
                            ? `₹${Math.round(Number(row.avgAmount)).toLocaleString("en-IN")}`
                            : "-"}
                        </td>
                      </>
                    )}
                    <td
                      style={{
                        padding: "5px 8px",
                        fontSize: "9.5px",
                        color: "#1e293b",
                        maxWidth: "180px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={row.topUser?.name || "-"}
                    >
                      {row.topUser?.name || "-"}
                    </td>
                    <td
                      style={{
                        padding: "5px 8px",
                        fontSize: "9.5px",
                        fontWeight: "700",
                        color: "#0f172a",
                        textAlign: "right",
                      }}
                    >
                      {row.topUser?.count
                        ? `₹${Math.round(Number(row.topUser.count)).toLocaleString("en-IN")}`
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table 2: Detailed Counsellors Tabular Ledger (Side-by-Side Clean Columns - ZERO CARDS!) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: gridColumnsStyle,
              gap: "12px",
              alignItems: "flex-start",
            }}
          >
            {regionalColumns.map((colCard) => {
              const colUsers = colCard.users || [];
              const cardColor = colCard.color || sec.themeColor;
              return (
                <div
                  key={colCard.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "6px",
                    overflow: "hidden",
                    background: "#ffffff",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
                  }}
                >
                  {/* Division Header Banner */}
                  <div
                    style={{
                      background: "#f8fafc",
                      borderBottom: `2px solid ${cardColor}`,
                      padding: "5px 8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "10px",
                        fontWeight: "700",
                        color: "#1e293b",
                        textTransform: "uppercase",
                        letterSpacing: "0.2px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "180px",
                      }}
                      title={colCard.title}
                    >
                      {colCard.title} ({colUsers.length})
                    </span>
                    <span
                      style={{
                        fontSize: "10.5px",
                        fontWeight: "800",
                        color: cardColor,
                      }}
                    >
                      {colCard.totalFormatted ||
                        `₹${Math.round(Number(colCard.totalAmount || 0)).toLocaleString("en-IN")}`}
                    </span>
                  </div>

                  {/* Counsellor Rows Table */}
                  <table
                    style={{ width: "100%", borderCollapse: "collapse" }}
                  >
                    <thead>
                      <tr
                        style={{
                          background: "#f1f5f9",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <th
                          style={{
                            width: "24px",
                            textAlign: "center",
                            padding: "3.5px 4px",
                            fontSize: "8.5px",
                            fontWeight: "700",
                            color: "#64748b",
                          }}
                        >
                          #
                        </th>
                        <th
                          style={{
                            textAlign: "left",
                            padding: "3.5px 6px",
                            fontSize: "8.5px",
                            fontWeight: "700",
                            color: "#475569",
                          }}
                        >
                          COUNSELLOR
                        </th>
                        <th
                          style={{
                            textAlign: "right",
                            padding: "3.5px 6px",
                            fontSize: "8.5px",
                            fontWeight: "700",
                            color: "#475569",
                          }}
                        >
                          AMOUNT
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {colUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            style={{
                              textAlign: "center",
                              padding: "14px",
                              fontSize: "9px",
                              color: "#94a3b8",
                            }}
                          >
                            No user records
                          </td>
                        </tr>
                      ) : (
                        colUsers.map((u, uIdx) => (
                          <tr
                            key={u.id || uIdx}
                            style={{
                              background:
                                uIdx % 2 === 0 ? "#ffffff" : "#f8fafc",
                              borderBottom: "1px solid #f1f5f9",
                            }}
                          >
                            <td
                              style={{
                                textAlign: "center",
                                padding: "3px 4px",
                                fontSize: "8.5px",
                                fontWeight: "700",
                                color: "#64748b",
                              }}
                            >
                              {uIdx + 1}
                            </td>
                            <td
                              style={{
                                padding: "3px 6px",
                                fontSize: "9px",
                                fontWeight: "600",
                                color: "#1e293b",
                                maxWidth: "160px",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                              title={u.name}
                            >
                              {u.name}
                            </td>
                            <td
                              style={{
                                textAlign: "right",
                                padding: "3px 6px",
                                fontSize: "9px",
                                fontWeight: "700",
                                color: "#0f172a",
                                whiteSpace: "nowrap",
                              }}
                            >
                              ₹{Math.round(Number(u.count || 0)).toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>

          {/* Extra Content (e.g. Payment Verification on Page 6) */}
          {extraContent}
        </div>

        {renderPdfFooter(pageNum)}
      </div>
    );
  };

  const renderPaymentVerificationSection = () => (
    <div
      style={{
        marginTop: "14px",
        borderRadius: "6px",
        border: "1px solid #e2e8f0",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          background: "#f5f3ff",
          padding: "6px 12px",
          borderBottom: "2px solid #7c3aed",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: "700",
            color: "#5b21b6",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <HiOutlineShieldCheck size={16} /> Payment Verification & Audit Reconciliation Status
        </span>
        <span
          style={{
            fontSize: "9.5px",
            fontWeight: "600",
            color: "#6d28d9",
            background: "#ede9fe",
            padding: "2px 8px",
            borderRadius: "10px",
          }}
        >
          Verified, Need to Verify & Rejected Collections
        </span>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", background: "#ffffff" }}>
        <thead>
          <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
            <th
              style={{
                textAlign: "left",
                padding: "8px 12px",
                fontSize: "10px",
                fontWeight: "700",
                color: "#059669",
                borderRight: "1px solid #e2e8f0",
                width: "33.33%",
              }}
            >
              VERIFIED PAYMENTS (APPROVED)
            </th>
            <th
              style={{
                textAlign: "left",
                padding: "8px 12px",
                fontSize: "10px",
                fontWeight: "700",
                color: "#7c3aed",
                borderRight: "1px solid #e2e8f0",
                width: "33.33%",
              }}
            >
              NEED TO VERIFY (AWAITING REVIEW)
            </th>
            <th
              style={{
                textAlign: "left",
                padding: "8px 12px",
                fontSize: "10px",
                fontWeight: "700",
                color: "#e11d48",
                width: "33.33%",
              }}
            >
              REJECTED PAYMENTS (ACTION REQ.)
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              style={{
                padding: "10px 12px",
                borderRight: "1px solid #e2e8f0",
                verticalAlign: "top",
              }}
            >
              <div
                style={{
                  fontSize: "17px",
                  fontWeight: "800",
                  color: "#059669",
                }}
              >
                ₹{Math.round(Number(reportData.verified)).toLocaleString("en-IN")}
              </div>
              <div
                style={{
                  fontSize: "9.5px",
                  color: "#059669",
                  fontWeight: "600",
                  marginTop: "3px",
                }}
              >
                {accountsAnalytics.verifiedPercent}% Verified & Approved
              </div>
              <div
                style={{
                  fontSize: "9px",
                  color: "#64748b",
                  marginTop: "3px",
                }}
              >
                Daily Avg: <strong>₹{Math.round(Number(accountsAnalytics.verifiedDailyAvg || 0)).toLocaleString("en-IN")}</strong> / day
              </div>
            </td>
            <td
              style={{
                padding: "10px 12px",
                borderRight: "1px solid #e2e8f0",
                verticalAlign: "top",
              }}
            >
              <div
                style={{
                  fontSize: "17px",
                  fontWeight: "800",
                  color: "#7c3aed",
                }}
              >
                ₹{Math.round(Number(reportData.need_to_verify)).toLocaleString("en-IN")}
              </div>
              <div
                style={{
                  fontSize: "9.5px",
                  color: "#7c3aed",
                  fontWeight: "600",
                  marginTop: "3px",
                }}
              >
                {accountsAnalytics.needToVerifyPercent}% Awaiting Verification
              </div>
              <div
                style={{
                  fontSize: "9px",
                  color: "#64748b",
                  marginTop: "3px",
                }}
              >
                Daily Avg: <strong>₹{Math.round(Number(accountsAnalytics.needToVerifyDailyAvg || 0)).toLocaleString("en-IN")}</strong> / day
              </div>
            </td>
            <td
              style={{
                padding: "10px 12px",
                verticalAlign: "top",
              }}
            >
              <div
                style={{
                  fontSize: "17px",
                  fontWeight: "800",
                  color: "#e11d48",
                }}
              >
                ₹{Math.round(Number(reportData.rejected)).toLocaleString("en-IN")}
              </div>
              <div
                style={{
                  fontSize: "9.5px",
                  color: "#e11d48",
                  fontWeight: "600",
                  marginTop: "3px",
                }}
              >
                {accountsAnalytics.rejectedPercent}% Declined
              </div>
              <div
                style={{
                  fontSize: "9px",
                  color: "#64748b",
                  marginTop: "3px",
                }}
              >
                Daily Avg: <strong>₹{Math.round(Number(accountsAnalytics.rejectedDailyAvg || 0)).toLocaleString("en-IN")}</strong> / day
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  const renderMasterMatrixPage = (pageUsers, chunkIdx) => {
    const pageNum = 6 + chunkIdx + 1;
    const startIdx = chunkIdx * MASTER_USERS_PER_PAGE;
    const isLastPage = chunkIdx === masterPageChunks.length - 1;

    return (
      <div className="accounts-pdf-page" style={PAGE_STYLE}>
        <div>
          {renderPdfHeader(
            `Master Performance Ledger (Part ${chunkIdx + 1} of ${masterPageChunks.length})`,
            pageNum,
          )}

          {/* Banner */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "#faf5ff",
              border: "1px solid #ddd6fe",
              borderLeft: "5px solid #7c3aed",
              borderRadius: "6px",
              padding: "7px 12px",
              marginBottom: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FiTable size={18} style={{ color: "#7c3aed" }} />
              <div>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: "800",
                    color: "#0f172a",
                  }}
                >
                  Master Counsellor Financial Performance Matrix
                </span>
                <span
                  style={{
                    fontSize: "10.5px",
                    color: "#64748b",
                    marginLeft: "8px",
                  }}
                >
                  (Ranks #{startIdx + 1} to #{startIdx + pageUsers.length} of {masterUsersList.length})
                </span>
              </div>
            </div>
            <span
              style={{
                fontSize: "10px",
                fontWeight: "700",
                padding: "3px 9px",
                borderRadius: "10px",
                background: "#ede9fe",
                color: "#6d28d9",
              }}
            >
              All 6 Financial Metrics Consolidated
            </span>
          </div>

          {/* Master Table */}
          <div
            style={{
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              overflow: "hidden",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                background: "#ffffff",
              }}
            >
              <thead>
                <tr
                  style={{
                    background: "#f1f5f9",
                    borderBottom: "2px solid #7c3aed",
                  }}
                >
                  <th
                    style={{
                      width: "28px",
                      textAlign: "center",
                      padding: "5px 6px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    #
                  </th>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "5px 8px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    COUNSELLOR / USER
                  </th>
                  <th
                    style={{
                      textAlign: "center",
                      padding: "5px 6px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    REGION
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    SALE VOLUME
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    COLLECTION
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    PENDING
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    NEW PAYMENT
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9px",
                      fontWeight: "700",
                      color: "#475569",
                    }}
                  >
                    RE-PAYMENT
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "5px 8px",
                      fontSize: "9px",
                      fontWeight: "800",
                      color: "#7c3aed",
                    }}
                  >
                    TOTAL COLL.
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageUsers.map((u, idx) => {
                  const globalRank = startIdx + idx + 1;
                  return (
                    <tr
                      key={u.id || idx}
                      style={{
                        background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <td
                        style={{
                          textAlign: "center",
                          padding: "3.5px 6px",
                          fontSize: "8.5px",
                          fontWeight: "700",
                          color: "#64748b",
                        }}
                      >
                        {globalRank}
                      </td>
                      <td
                        style={{
                          padding: "3.5px 8px",
                          fontSize: "9px",
                          fontWeight: "600",
                          color: "#0f172a",
                          maxWidth: "180px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={u.name}
                      >
                        {u.name}
                      </td>
                      <td
                        style={{
                          textAlign: "center",
                          padding: "3.5px 6px",
                          fontSize: "8.5px",
                          fontWeight: "600",
                          color: "#475569",
                        }}
                      >
                        {u.regionName}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "3.5px 8px",
                          fontSize: "9px",
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        ₹{Math.round(u.sale_volume || 0).toLocaleString("en-IN")}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "3.5px 8px",
                          fontSize: "9px",
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        ₹{Math.round(u.collection || 0).toLocaleString("en-IN")}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "3.5px 8px",
                          fontSize: "9px",
                          fontWeight: "600",
                          color: u.pending_payment > 0 ? "#e11d48" : "#64748b",
                        }}
                      >
                        ₹{Math.round(u.pending_payment || 0).toLocaleString("en-IN")}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "3.5px 8px",
                          fontSize: "9px",
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        ₹{Math.round(u.new_payment || 0).toLocaleString("en-IN")}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "3.5px 8px",
                          fontSize: "9px",
                          fontWeight: "600",
                          color: "#1e293b",
                        }}
                      >
                        ₹{Math.round(u.re_payment || 0).toLocaleString("en-IN")}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "3.5px 8px",
                          fontSize: "9.5px",
                          fontWeight: "800",
                          color: "#7c3aed",
                        }}
                      >
                        ₹{Math.round(u.total_collection || 0).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  );
                })}

                {isLastPage && (
                  <tr
                    style={{
                      background: "#f5f3ff",
                      borderTop: "2px solid #7c3aed",
                    }}
                  >
                    <td
                      colSpan={3}
                      style={{
                        padding: "5px 8px",
                        fontSize: "9px",
                        fontWeight: "800",
                        color: "#5b21b6",
                        textAlign: "right",
                      }}
                    >
                      TOTAL COMPANY SUM ({masterUsersList.length} COUNSELLORS):
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        padding: "5px 8px",
                        fontSize: "9px",
                        fontWeight: "800",
                        color: "#0f172a",
                      }}
                    >
                      ₹{Math.round(totalSaleVolume).toLocaleString("en-IN")}
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        padding: "5px 8px",
                        fontSize: "9px",
                        fontWeight: "800",
                        color: "#0f172a",
                      }}
                    >
                      ₹{Math.round(totalCollection).toLocaleString("en-IN")}
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        padding: "5px 8px",
                        fontSize: "9px",
                        fontWeight: "800",
                        color: "#e11d48",
                      }}
                    >
                      ₹{Math.round(totalPending).toLocaleString("en-IN")}
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        padding: "5px 8px",
                        fontSize: "9px",
                        fontWeight: "800",
                        color: "#0f172a",
                      }}
                    >
                      ₹{Math.round(totalNewPayment).toLocaleString("en-IN")}
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        padding: "5px 8px",
                        fontSize: "9px",
                        fontWeight: "800",
                        color: "#0f172a",
                      }}
                    >
                      ₹{Math.round(totalRePayment).toLocaleString("en-IN")}
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        padding: "5px 8px",
                        fontSize: "9.5px",
                        fontWeight: "800",
                        color: "#7c3aed",
                      }}
                    >
                      ₹{Math.round(totalCollectionSum).toLocaleString("en-IN")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {renderPdfFooter(pageNum)}
      </div>
    );
  };

  return (
    <>
      {/* PAGE 1: Section 1 (Sale Volume Summary & Regional Distribution) */}
      {renderSectionPage(sectionsData[0], 1)}

      {/* PAGE 2: Section 2 (Collection Summary & Regional Distribution) */}
      {renderSectionPage(sectionsData[1], 2)}

      {/* PAGE 3: Section 3 (Pending Payment Summary & Regional Distribution) */}
      {renderSectionPage(sectionsData[2], 3)}

      {/* PAGE 4: Section 4 (New Payment Collection Summary & Regional Distribution) */}
      {renderSectionPage(sectionsData[3], 4)}

      {/* PAGE 5: Section 5 (Re-Payment Collection Summary & Regional Distribution) */}
      {renderSectionPage(sectionsData[4], 5)}

      {/* PAGE 6: Section 6 (Total Collection) + Payment Verification & Audit Status */}
      {renderSectionPage(
        sectionsData[5],
        6,
        renderPaymentVerificationSection(),
      )}

      {/* PAGES 7+: Master Counsellor Financial Performance Matrix (All Users x All 6 Metrics) */}
      {masterPageChunks.map((chunkUsers, idx) =>
        renderMasterMatrixPage(chunkUsers, idx),
      )}
    </>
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
  const pdfExportRef = useRef(null);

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
    sale_volume_new: null,
    total_collection_new: null,
    pending_payment_new: null,
    new_payment_new: null,
    re_payment_new: null,
    collection_new: null,
    region_branches_usersCounts: [],
    accounts_region_reports: [],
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
        user_ids:
          selectedUserIdRef.current && selectedUserIdRef.current.length >= 1
            ? selectedUserIdRef.current
            : [],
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
        user_ids:
          selectedUserIdRef.current && selectedUserIdRef.current.length >= 1
            ? selectedUserIdRef.current
            : [],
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
          : [],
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
    const activeSelectedUsers =
      selectedUserIdRef.current && selectedUserIdRef.current.length >= 1
        ? selectedUserIdRef.current
        : user_ids && user_ids.length >= 1 && selectedUserId.length >= 1
          ? user_ids
          : [];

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
      // NOTE: region_id and branch_id are purposely not passed so that all regions/branches data is returned
      user_ids: activeSelectedUsers,
      convenience_fees_type: convenienceFees,
    };

    try {
      const response = await getAccountsReportsCounts(payload);
      const apiData =
        response?.data?.data || response?.data?.result || response?.data || {};

      if (apiData) {
        setReportData({
          sale_volume:
            Number(
              apiData.sale_volume_new?.total !== undefined
                ? apiData.sale_volume_new.total
                : apiData.sale_volume,
            ) || 0,
          gst_amount: Number(apiData.gst_amount) || 0,
          course_fees: Number(apiData.course_fees) || 0,
          collection:
            Number(
              apiData.collection_new?.total !== undefined
                ? apiData.collection_new.total
                : apiData.collection,
            ) || 0,
          total_collection:
            Number(
              apiData.total_collection_new?.total !== undefined
                ? apiData.total_collection_new.total
                : apiData.total_collection,
            ) || 0,
          new_payment_collection:
            Number(
              apiData.new_payment_new?.total !== undefined
                ? apiData.new_payment_new.total
                : apiData.new_payment || apiData.new_payment_collection,
            ) || 0,
          re_payment_collection:
            Number(
              apiData.re_payment_new?.total !== undefined
                ? apiData.re_payment_new.total
                : apiData.re_payment || apiData.re_payment_collection,
            ) || 0,
          pending_payment:
            Number(
              apiData.pending_payment_new?.total !== undefined
                ? apiData.pending_payment_new.total
                : apiData.pending_payment,
            ) || 0,
          need_to_verify: Number(apiData.need_to_verify) || 0,
          verified: Number(apiData.verified) || 0,
          rejected: Number(apiData.rejected) || 0,
          admission_total: Number(apiData.admission_total) || 0,
          sale_volume_new: apiData.sale_volume_new || null,
          total_collection_new: apiData.total_collection_new || null,
          pending_payment_new: apiData.pending_payment_new || null,
          new_payment_new: apiData.new_payment_new || null,
          re_payment_new: apiData.re_payment_new || null,
          collection_new: apiData.collection_new || null,
          region_branches_usersCounts: Array.isArray(
            apiData.region_branches_usersCounts,
          )
            ? apiData.region_branches_usersCounts
            : [],
          accounts_region_reports: Array.isArray(
            apiData.accounts_region_reports,
          )
            ? apiData.accounts_region_reports
            : [],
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
          setSelectedBranchId(null);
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
        user_ids: value.length >= 1 ? value : [],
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
    const saleVolume = Math.round(
      Number(
        reportData.sale_volume_new?.total !== undefined
          ? reportData.sale_volume_new.total
          : reportData.sale_volume,
      ) || 0,
    );
    const gstAmount = Math.round(Number(reportData.gst_amount) || 0);
    const courseFees = Math.round(Number(reportData.course_fees) || 0);
    const collection = Math.round(
      Number(
        reportData.collection_new?.total !== undefined
          ? reportData.collection_new.total
          : reportData.collection,
      ) || 0,
    );
    const totalCollection = Math.round(
      Number(
        reportData.total_collection_new?.total !== undefined
          ? reportData.total_collection_new.total
          : reportData.total_collection,
      ) || 0,
    );
    const newPaymentCollection = Math.round(
      Number(
        reportData.new_payment_new?.total !== undefined
          ? reportData.new_payment_new.total
          : reportData.new_payment || reportData.new_payment_collection,
      ) || 0,
    );
    const rePaymentCollection = Math.round(
      Number(
        reportData.re_payment_new?.total !== undefined
          ? reportData.re_payment_new.total
          : reportData.re_payment || reportData.re_payment_collection,
      ) || 0,
    );
    const pendingPayment = Math.round(
      Number(
        reportData.pending_payment_new?.total !== undefined
          ? reportData.pending_payment_new.total
          : reportData.pending_payment,
      ) || 0,
    );
    const needToVerify = Math.round(Number(reportData.need_to_verify) || 0);
    const verified = Math.round(Number(reportData.verified) || 0);
    const rejected = Math.round(Number(reportData.rejected) || 0);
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
    const saleVolumeAvgPerAdmission =
      admissionTotal > 0 ? Math.round(saleVolume / admissionTotal) : 0;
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
      saleVolumeAvgPerAdmission,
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
  // Dynamic Regional / Branch Cards Builder for the 6 Accounts Metrics
  // Integrates the updated API response with _new objects containing user_customer_counts
  // ---------------------------------------------------------------------------
  const buildRegionalCardsData = (
    metricKey,
    overallTotalValue,
    themeColor = "#0284c7",
    newKey = null,
  ) => {
    // 1. Resolve which _new object in reportData contains the user_customer_counts
    const resolvedNewKey =
      newKey ||
      `${metricKey}_new` ||
      (metricKey === "new_payment_collection" ? "new_payment_new" : "") ||
      (metricKey === "re_payment_collection" ? "re_payment_new" : "");

    const newMetricData =
      reportData?.[resolvedNewKey] ||
      reportData?.[`${metricKey}_new`] ||
      (metricKey === "new_payment_collection"
        ? reportData?.new_payment_new
        : null) ||
      (metricKey === "re_payment_collection"
        ? reportData?.re_payment_new
        : null);

    // Check if API has returned regional data for this metric
    const rawRegions =
      newMetricData?.user_customer_counts ||
      reportData?.[`${metricKey}_regions`] ||
      reportData?.region_branches_usersCounts ||
      reportData?.accounts_region_reports;

    let apiRegions =
      Array.isArray(rawRegions) && rawRegions.length > 0
        ? rawRegions
        : DEFAULT_ACCOUNTS_REGIONS;

    // If accountsUsers are present from getUsersByTheirRole and apiRegions is default, enrich them:
    if (
      (!rawRegions || rawRegions.length === 0) &&
      Array.isArray(accountsUsers) &&
      accountsUsers.length > 0
    ) {
      const hubList = [];
      const chnList = [];
      const bngList = [];

      accountsUsers.forEach((u) => {
        const code = String(u.view_user_id || u.user_id || "").toUpperCase();
        const userObj = {
          user_id: u.user_id || u.view_user_id,
          view_user_id: u.view_user_id,
          user_name: u.user_name || u.name,
          amount: Math.round(
            Number(u.amount !== undefined ? u.amount : u[metricKey] || 0) || 0,
          ),
          count: Math.round(
            Number(u.amount !== undefined ? u.amount : u[metricKey] || 0) || 0,
          ),
        };
        if (
          u.region_id === 3 ||
          u.region_id === "3" ||
          code.startsWith("HUB")
        ) {
          hubList.push(userObj);
        } else if (
          u.region_id === 1 ||
          u.region_id === "1" ||
          code.startsWith("CHN")
        ) {
          chnList.push(userObj);
        } else if (
          u.region_id === 2 ||
          u.region_id === "2" ||
          code.startsWith("BNG")
        ) {
          bngList.push(userObj);
        }
      });

      apiRegions = DEFAULT_ACCOUNTS_REGIONS.map((reg) => {
        let usersForReg = [];
        if (reg.region_id === 3 && hubList.length > 0) usersForReg = hubList;
        else if (reg.region_id === 1 && chnList.length > 0)
          usersForReg = chnList;
        else if (reg.region_id === 2 && bngList.length > 0)
          usersForReg = bngList;

        if (usersForReg.length > 0) {
          return {
            ...reg,
            branches: reg.branches.map((b, bIdx) => ({
              ...b,
              users: bIdx === 0 ? usersForReg : [],
            })),
          };
        }
        return reg;
      });
    }

    const REGION_PALETTE = [
      "#0284c7", // Sky Blue
      "#4f46e5", // Indigo
      "#ea580c", // Orange
      "#10b981", // Emerald
      "#ec4899", // Pink
      "#8b5cf6", // Purple
      "#06b6d4", // Cyan
      "#f59e0b", // Amber
    ];

    const activeRegionId =
      selectedRegionId !== null &&
      selectedRegionId !== undefined &&
      selectedRegionId !== "" &&
      selectedRegionId !== "null"
        ? selectedRegionId
        : null;

    const activeBranchId =
      selectedBranchId !== null &&
      selectedBranchId !== undefined &&
      selectedBranchId !== "" &&
      selectedBranchId !== "null"
        ? selectedBranchId
        : null;

    // Calculate Overall Total and all users across all regions
    const allUsersMap = {};
    let calculatedTotal = 0;

    apiRegions.forEach((reg) => {
      let calculatedRegTotal = 0;
      (reg.branches || []).forEach((br) => {
        (br.users || []).forEach((u) => {
          const key = u.user_id || u.view_user_id || u.user_name;
          const amount = Math.round(
            Number(
              u.amount !== undefined
                ? u.amount
                : u[metricKey] || u.count || u.customer_count,
            ) || 0,
          );
          calculatedRegTotal += amount;
          const displayName = u.view_user_id
            ? `${u.view_user_id} - ${u.user_name}`
            : u.user_name;

          if (!allUsersMap[key]) {
            allUsersMap[key] = {
              id: key,
              name: displayName,
              count: amount,
            };
          } else {
            allUsersMap[key].count += amount;
          }
        });
      });

      const regAmt = Math.round(
        Number(
          reg.total !== undefined
            ? reg.total
            : reg[metricKey] || reg.total_count || reg.total_amount,
        ) ||
          calculatedRegTotal ||
          0,
      );
      calculatedTotal += regAmt;
    });

    const overallTotal = Math.round(
      Number(
        newMetricData?.total !== undefined
          ? newMetricData.total
          : overallTotalValue,
      ) ||
        calculatedTotal ||
        0,
    );
    const overallUsers = Object.values(allUsersMap).sort(
      (a, b) => b.count - a.count,
    );

    const isSaleVolume = metricKey === "sale_volume";
    let overallCustomerCount = 0;
    if (isSaleVolume) {
      overallCustomerCount =
        Number(reportData.admission_total) ||
        apiRegions.reduce((sum, reg) => {
          const c =
            Number(
              reg.total_customer_count !== undefined
                ? reg.total_customer_count
                : reg.customer_count,
            ) ||
            (reg.branches || []).reduce(
              (bSum, br) => bSum + (Number(br.customer_count) || 0),
              0,
            );
          return sum + c;
        }, 0);
    }
    const overallAvg =
      overallCustomerCount > 0
        ? Math.round(overallTotal / overallCustomerCount)
        : 0;

    const overallCard = {
      id: "overall",
      title: "1. OVERALL",
      totalAmount: overallTotal,
      totalFormatted:
        overallTotal > 0
          ? `₹${Math.round(overallTotal).toLocaleString("en-IN")}`
          : "0",
      rateLabel: "TOTAL",
      color: themeColor,
      customerCount: isSaleVolume ? overallCustomerCount : undefined,
      avgAmount: isSaleVolume ? overallAvg : undefined,
      users: overallUsers,
    };

    // Helper to build a region card
    const buildRegionCard = (reg, cardIndex, customRateLabel = null) => {
      const regUsersMap = {};
      let calculatedRegTotal = 0;

      (reg.branches || []).forEach((br) => {
        (br.users || []).forEach((u) => {
          const key = u.user_id || u.view_user_id || u.user_name;
          const amount = Math.round(
            Number(
              u.amount !== undefined
                ? u.amount
                : u[metricKey] || u.count || u.customer_count,
            ) || 0,
          );
          calculatedRegTotal += amount;
          const displayName = u.view_user_id
            ? `${u.view_user_id} - ${u.user_name}`
            : u.user_name;

          if (!regUsersMap[key]) {
            regUsersMap[key] = {
              id: key,
              name: displayName,
              count: amount,
            };
          } else {
            regUsersMap[key].count += amount;
          }
        });
      });

      const regUsers = Object.values(regUsersMap).sort(
        (a, b) => b.count - a.count,
      );
      const regCount = Math.round(
        Number(
          reg.total !== undefined
            ? reg.total
            : reg[metricKey] || reg.total_count || reg.total_amount,
        ) ||
          calculatedRegTotal ||
          0,
      );

      const pct =
        overallTotal > 0 ? ((regCount / overallTotal) * 100).toFixed(1) : "0.0";

      let regCustomerCount = 0;
      if (isSaleVolume) {
        regCustomerCount =
          Number(
            reg.total_customer_count !== undefined
              ? reg.total_customer_count
              : reg.customer_count,
          ) || 0;
        if (!regCustomerCount && Array.isArray(reg.branches)) {
          regCustomerCount = reg.branches.reduce(
            (sum, b) => sum + (Number(b.customer_count) || 0),
            0,
          );
        }
      }
      const regAvg =
        regCustomerCount > 0 ? Math.round(regCount / regCustomerCount) : 0;

      const regName = String(reg.region || reg.region_name || "").toUpperCase();

      return {
        id: `region-${reg.region_id || cardIndex}`,
        title: `${cardIndex}. ${regName}`,
        totalAmount: regCount,
        totalFormatted:
          regCount > 0
            ? `₹${Math.round(regCount).toLocaleString("en-IN")}`
            : "0",
        rateLabel:
          customRateLabel !== null
            ? customRateLabel
            : `${pct}% In ${reg.region || reg.region_name}`,
        color: themeColor,
        customerCount: isSaleVolume ? regCustomerCount : undefined,
        avgAmount: isSaleVolume ? regAvg : undefined,
        users: regUsers,
      };
    };

    // Helper to build a branch card
    const buildBranchCard = (
      br,
      cardIndex,
      baseTotal = overallTotal,
      regName = "",
    ) => {
      const brUsers = (br.users || [])
        .map((u) => ({
          id: u.user_id || u.view_user_id || u.user_name,
          name: u.view_user_id
            ? `${u.view_user_id} - ${u.user_name}`
            : u.user_name,
          count: Math.round(
            Number(
              u.amount !== undefined
                ? u.amount
                : u[metricKey] || u.count || u.customer_count,
            ) || 0,
          ),
        }))
        .sort((a, b) => b.count - a.count);

      const calculatedBrTotal = brUsers.reduce((sum, u) => sum + u.count, 0);
      const brCount = Math.round(
        Number(
          br.total !== undefined
            ? br.total
            : br[metricKey] || br.total_count || br.total_amount,
        ) ||
          calculatedBrTotal ||
          0,
      );

      // Calculate percentage against the overall amount, not the regional amount
      const targetBase = baseTotal > 0 ? baseTotal : overallTotal;
      const pct =
        targetBase > 0 ? ((brCount / targetBase) * 100).toFixed(1) : "0.0";

      let brCustomerCount = 0;
      if (isSaleVolume) {
        brCustomerCount = Number(br.customer_count) || 0;
      }
      const brAvg =
        brCustomerCount > 0 ? Math.round(brCount / brCustomerCount) : 0;

      const branchName = String(br.branch_name || br.name || "").toUpperCase();

      return {
        id: `branch-${br.branch_id || cardIndex}`,
        title: `${cardIndex}. ${branchName}`,
        totalAmount: brCount,
        totalFormatted:
          brCount > 0 ? `₹${Math.round(brCount).toLocaleString("en-IN")}` : "0",
        rateLabel: `${pct}% In ${br.branch_name || br.name}`,
        color: themeColor,
        customerCount: isSaleVolume ? brCustomerCount : undefined,
        avgAmount: isSaleVolume ? brAvg : undefined,
        users: brUsers,
      };
    };

    // Helper to check if a region is HUB
    const isRegHub = (reg) => {
      if (!reg) return false;
      const regId = String(reg.region_id || reg.id || "");
      const regName = String(reg.region || reg.region_name || "")
        .toLowerCase()
        .trim();
      return regId === "3" || regName === "hub";
    };

    // -------------------------------------------------------------------------
    // State 3: Branch selected
    // Show: 1. Region Card (e.g. 1. CHENNAI), 2. Selected Branch Card (e.g. 2. VELACHERY)
    // -------------------------------------------------------------------------
    if (activeBranchId) {
      let selectedReg = null;
      if (activeRegionId) {
        selectedReg = apiRegions.find(
          (r) =>
            String(r.region_id) === String(activeRegionId) ||
            String(r.id) === String(activeRegionId) ||
            String(r.region || r.region_name || "")
              .toLowerCase()
              .trim() === String(activeRegionId).toLowerCase().trim(),
        );
      }
      if (!selectedReg) {
        selectedReg = apiRegions.find((r) =>
          (r.branches || []).some(
            (b) =>
              String(b.branch_id || b.id) === String(activeBranchId) ||
              String(b.branch_name || b.name || "")
                .toLowerCase()
                .trim() === String(activeBranchId).toLowerCase().trim(),
          ),
        );
      }
      if (!selectedReg) selectedReg = apiRegions[0];

      // If HUB region, show Overall card and HUB Card, don't show Virtual branch card
      if (isRegHub(selectedReg)) {
        const regionCard = buildRegionCard(selectedReg, 2);
        return [overallCard, regionCard];
      }

      const regionCard = buildRegionCard(selectedReg, 1);
      const regTotal = regionCard.totalAmount;

      const selectedBranch =
        (selectedReg?.branches || []).find(
          (b) =>
            String(b.branch_id || b.id) === String(activeBranchId) ||
            String(b.branch_name || b.name || "")
              .toLowerCase()
              .trim() === String(activeBranchId).toLowerCase().trim(),
        ) || (selectedReg?.branches || [])[0];

      if (selectedBranch) {
        const branchCard = buildBranchCard(
          selectedBranch,
          2,
          overallTotal,
          selectedReg?.region || selectedReg?.region_name,
        );
        return [regionCard, branchCard];
      }

      return [regionCard];
    }

    // -------------------------------------------------------------------------
    // State 2: Region selected, no branch selected
    // Show: 1. OVERALL, 2. Region Card (e.g. 2. CHENNAI), 3..N. Region's branch cards
    // -------------------------------------------------------------------------
    if (activeRegionId) {
      const selectedReg =
        apiRegions.find(
          (r) =>
            String(r.region_id) === String(activeRegionId) ||
            String(r.id) === String(activeRegionId) ||
            String(r.region || r.region_name || "")
              .toLowerCase()
              .trim() === String(activeRegionId).toLowerCase().trim(),
        ) || apiRegions[0];

      if (!selectedReg) return [overallCard];

      const regionCard = buildRegionCard(selectedReg, 2);
      const regTotal = regionCard.totalAmount;

      // If HUB region, show Overall card and HUB Card, don't show Virtual branch card
      if (isRegHub(selectedReg)) {
        return [overallCard, regionCard];
      }

      // Filter out Virtual branch if any
      const validBranches = (selectedReg.branches || []).filter(
        (br) =>
          String(br.branch_name || br.name || "")
            .toLowerCase()
            .trim() !== "virtual",
      );

      const branchCards = validBranches.map((br, bIdx) =>
        buildBranchCard(
          br,
          bIdx + 3,
          overallTotal,
          selectedReg.region || selectedReg.region_name,
        ),
      );

      return [overallCard, regionCard, ...branchCards];
    }

    // -------------------------------------------------------------------------
    // State 1: Neither Region nor Branch selected
    // Show: 1. OVERALL, 2. HUB, 3. CHENNAI, 4. BANGALORE
    // -------------------------------------------------------------------------
    const PREFERRED_REGION_ORDER = ["hub", "chennai", "bangalore"];
    const sortedRegions = [...apiRegions].sort((a, b) => {
      const nameA = String(a.region || a.region_name || "")
        .toLowerCase()
        .trim();
      const nameB = String(b.region || b.region_name || "")
        .toLowerCase()
        .trim();
      const idxA = PREFERRED_REGION_ORDER.indexOf(nameA);
      const idxB = PREFERRED_REGION_ORDER.indexOf(nameB);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return nameA.localeCompare(nameB);
    });

    const regionCards = sortedRegions.map((reg, idx) =>
      buildRegionCard(reg, idx + 2),
    );

    return [overallCard, ...regionCards];
  };

  const ACCOUNTS_SECTIONS_CONFIG = [
    {
      id: "sale_volume",
      metricKey: "sale_volume",
      newKey: "sale_volume_new",
      title: "Sale Volume",
      icon: <FiTrendingUp style={{ color: "#4f46e5" }} size={19} />,
      badgeBg: "#f5f3ff",
      badgeColor: "#4f46e5",
      themeColor: "#4f46e5",
      totalAmount: Math.round(
        Number(
          reportData.sale_volume_new?.total !== undefined
            ? reportData.sale_volume_new.total
            : reportData.sale_volume,
        ) || 0,
      ),
    },
    {
      id: "collection",
      metricKey: "collection",
      newKey: "collection_new",
      title: "Collection",
      icon: <FaRupeeSign style={{ color: "#059669" }} size={18} />,
      badgeBg: "#ecfdf5",
      badgeColor: "#059669",
      themeColor: "#059669",
      totalAmount: Math.round(
        Number(
          reportData.collection_new?.total !== undefined
            ? reportData.collection_new.total
            : reportData.collection,
        ) || 0,
      ),
    },
    {
      id: "pending_payment",
      metricKey: "pending_payment",
      newKey: "pending_payment_new",
      title: "Pending Payment",
      icon: <FiClock style={{ color: "#dc2626" }} size={19} />,
      badgeBg: "#fef2f2",
      badgeColor: "#dc2626",
      themeColor: "#dc2626",
      totalAmount: Math.round(
        Number(
          reportData.pending_payment_new?.total !== undefined
            ? reportData.pending_payment_new.total
            : reportData.pending_payment,
        ) || 0,
      ),
    },
    {
      id: "new_payment",
      metricKey: "new_payment",
      newKey: "new_payment_new",
      title: "New Payment Collection",
      icon: <LuIndianRupee style={{ color: "#0284c7" }} size={18} />,
      badgeBg: "#f0f9ff",
      badgeColor: "#0284c7",
      themeColor: "#0284c7",
      totalAmount: Math.round(
        Number(
          reportData.new_payment_new?.total !== undefined
            ? reportData.new_payment_new.total
            : reportData.new_payment_collection || reportData.new_payment,
        ) || 0,
      ),
    },
    {
      id: "re_payment",
      metricKey: "re_payment",
      newKey: "re_payment_new",
      title: "Re-Payment Collection",
      icon: <LuRefreshCw style={{ color: "#ea580c" }} size={18} />,
      badgeBg: "#fff7ed",
      badgeColor: "#ea580c",
      themeColor: "#ea580c",
      totalAmount: Math.round(
        Number(
          reportData.re_payment_new?.total !== undefined
            ? reportData.re_payment_new.total
            : reportData.re_payment_collection || reportData.re_payment,
        ) || 0,
      ),
    },
    {
      id: "total_collection",
      metricKey: "total_collection",
      newKey: "total_collection_new",
      title: "Total Collection",
      icon: <TbTargetArrow style={{ color: "#059669" }} size={19} />,
      badgeBg: "#ecfdf5",
      badgeColor: "#059669",
      themeColor: "#059669",
      totalAmount: Math.round(
        Number(
          reportData.total_collection_new?.total !== undefined
            ? reportData.total_collection_new.total
            : reportData.total_collection,
        ) || 0,
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // PDF Export
  // ---------------------------------------------------------------------------
  const handleDownloadPDF = async () => {
    if (isLoading) {
      CommonMessage("warning", "Please wait for report data to finish loading");
      return;
    }

    try {
      setIsExporting(true);
      CommonMessage("info", "Generating high-resolution Accounts PDF report...");

      // Small delay to allow state and DOM to mount export template
      await new Promise((resolve) => setTimeout(resolve, 400));

      if (document.fonts) {
        await document.fonts.ready;
      }

      if (!pdfExportRef.current) {
        throw new Error("Export container not ready");
      }

      const pageElements =
        pdfExportRef.current.querySelectorAll(".accounts-pdf-page");
      if (!pageElements || pageElements.length === 0) {
        throw new Error("No PDF pages generated");
      }

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      for (let i = 0; i < pageElements.length; i++) {
        const pageEl = pageElements[i];
        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          logging: false,
          width: 1120,
          height: 1584,
          windowWidth: 1120,
          windowHeight: 1584,
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.95);

        if (i > 0) {
          pdf.addPage("a4", "portrait");
        }

        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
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

      // Executive KPI Overview Summary
      rows.push(["EXECUTIVE FINANCIAL KPI SUMMARY"]);
      rows.push([
        "Metric Name",
        "Raw Amount (₹)",
        "Formatted Amount",
        "Customer Count / Ratio",
        "Notes",
      ]);
      rows.push([
        "Sale Volume",
        Math.round(Number(accountsAnalytics.saleVolume)),
        `₹${Math.round(Number(accountsAnalytics.saleVolume)).toLocaleString("en-IN")}`,
        `${Number(accountsAnalytics.admissionTotal || 0).toLocaleString("en-IN")} admissions`,
        `Avg: ₹${Math.round(Number(accountsAnalytics.saleVolumeAvgPerAdmission || 0)).toLocaleString("en-IN")} / admission`,
      ]);
      rows.push([
        "Course Fees",
        Math.round(Number(accountsAnalytics.courseFees)),
        `₹${Math.round(Number(accountsAnalytics.courseFees)).toLocaleString("en-IN")}`,
        `${accountsAnalytics.courseFeesPercent}% of Sale Volume`,
        `Daily Avg: ₹${Math.round(Number(accountsAnalytics.courseFeesDailyAvg || 0)).toLocaleString("en-IN")}`,
      ]);
      rows.push([
        "GST Amount (18%)",
        Math.round(Number(accountsAnalytics.gstAmount)),
        `₹${Math.round(Number(accountsAnalytics.gstAmount)).toLocaleString("en-IN")}`,
        `${accountsAnalytics.gstAmountPercent}% of Sale Volume`,
        `Daily Avg: ₹${Math.round(Number(accountsAnalytics.gstAmountDailyAvg || 0)).toLocaleString("en-IN")}`,
      ]);
      rows.push([
        "Collection",
        Math.round(Number(accountsAnalytics.collection)),
        `₹${Math.round(Number(accountsAnalytics.collection)).toLocaleString("en-IN")}`,
        `${accountsAnalytics.salesCollectionRatio} realized`,
        `Daily Avg: ₹${Math.round(Number(accountsAnalytics.collectionDailyAvg || 0)).toLocaleString("en-IN")}`,
      ]);
      rows.push([
        "Total Collection",
        Math.round(Number(accountsAnalytics.totalCollection)),
        `₹${Math.round(Number(accountsAnalytics.totalCollection)).toLocaleString("en-IN")}`,
        `${accountsAnalytics.collectionRatio} of Sale Volume`,
        accountsAnalytics.isTargetAchieved
          ? "Target Achieved"
          : `Below Target (${accountsAnalytics.targetAchievementPercent}%)`,
      ]);
      rows.push([
        "New Payment Collection",
        Math.round(Number(accountsAnalytics.newPaymentCollection)),
        `₹${Math.round(Number(accountsAnalytics.newPaymentCollection)).toLocaleString("en-IN")}`,
        `${accountsAnalytics.newPaymentRatio} of Collection`,
        `Daily Avg: ₹${Math.round(Number(accountsAnalytics.newPaymentCollectionDailyAvg || 0)).toLocaleString("en-IN")}`,
      ]);
      rows.push([
        "Re-Payment Collection",
        Math.round(Number(accountsAnalytics.rePaymentCollection)),
        `₹${Math.round(Number(accountsAnalytics.rePaymentCollection)).toLocaleString("en-IN")}`,
        `${accountsAnalytics.rePaymentRatio} of Collection`,
        `Daily Avg: ₹${Math.round(Number(accountsAnalytics.rePaymentCollectionDailyAvg || 0)).toLocaleString("en-IN")}`,
      ]);
      rows.push([
        "Pending Payment",
        Math.round(Number(accountsAnalytics.pendingPayment)),
        `₹${Math.round(Number(accountsAnalytics.pendingPayment)).toLocaleString("en-IN")}`,
        `${accountsAnalytics.pendingRatio} pending`,
        `Daily Avg: ₹${Math.round(Number(accountsAnalytics.pendingPaymentDailyAvg || 0)).toLocaleString("en-IN")}`,
      ]);
      rows.push([]);

      // Loop through all 6 Accounts Regional & User Distribution Sections
      ACCOUNTS_SECTIONS_CONFIG.forEach((sec, sIdx) => {
        const sectionNum = sIdx + 1;
        const sectionTitle = selectedRegionId
          ? `Branch-Wise ${sec.title} Summary & Regional Distribution`
          : `${sec.title} Summary & Regional Distribution`;

        rows.push([`${sectionNum}. ${sectionTitle.toUpperCase()}`]);

        const isSecSaleVolume = sec.metricKey === "sale_volume";
        if (isSecSaleVolume) {
          rows.push([
            "Metric Name",
            "Total Amount (₹)",
            "Formatted Amount",
            "Total Customers",
            "Sale Volume Avg (₹)",
          ]);
          const totalVol = Math.round(
            Number(
              reportData.sale_volume_new?.total !== undefined
                ? reportData.sale_volume_new.total
                : accountsAnalytics.saleVolume,
            ) || 0,
          );
          const totalCust =
            Number(reportData.admission_total) ||
            (reportData.sale_volume_new?.user_customer_counts || []).reduce(
              (sum, r) =>
                sum + (Number(r.total_customer_count || r.customer_count) || 0),
              0,
            );
          const avgVol =
            totalCust > 0 ? Math.round(Number(totalVol) / totalCust) : 0;
          rows.push([
            sec.title,
            Number(totalVol),
            `₹${Math.round(Number(totalVol)).toLocaleString("en-IN")}`,
            `${Number(totalCust).toLocaleString("en-IN")} customers`,
            `₹${Math.round(Number(avgVol)).toLocaleString("en-IN")}`,
          ]);
        } else {
          rows.push([
            "Metric Name",
            "Total Amount (₹)",
            "Formatted Amount",
            "Share / Status",
          ]);
          const totalVal = Math.round(Number(sec.totalAmount) || 0);
          let shareStatus = "";
          if (sec.metricKey === "collection") {
            shareStatus = `${accountsAnalytics.salesCollectionRatio} realized`;
          } else if (sec.metricKey === "pending_payment") {
            shareStatus = `${accountsAnalytics.pendingRatio} pending`;
          } else if (sec.metricKey === "new_payment") {
            shareStatus = `${accountsAnalytics.newPaymentRatio} of collection`;
          } else if (sec.metricKey === "re_payment") {
            shareStatus = `${accountsAnalytics.rePaymentRatio} installments`;
          } else if (sec.metricKey === "total_collection") {
            shareStatus = `${accountsAnalytics.isTargetAchieved ? "Target Achieved" : "Below ₹3L/Day Target"} (${accountsAnalytics.targetAchievementPercent}% of ₹${Math.round(Number(accountsAnalytics.periodTarget)).toLocaleString("en-IN")})`;
          }
          rows.push([
            sec.title,
            Number(totalVal),
            `₹${Math.round(Number(totalVal)).toLocaleString("en-IN")}`,
            shareStatus,
          ]);
        }
        rows.push([]);

        // Detailed Regional Cards and Ranked Users
        const cards = buildRegionalCardsData(
          sec.metricKey,
          sec.totalAmount,
          sec.themeColor,
          sec.newKey,
        );

        if (isSecSaleVolume) {
          rows.push([
            "Division / Card",
            "Division Total (₹)",
            "Formatted Division Total",
            "Share / Rate",
            "Customer Count",
            "Sale Volume Avg (₹)",
            "User Rank",
            "Counsellor / User Name",
            "User Amount (₹)",
            "Formatted User Amount",
          ]);
          cards.forEach((card) => {
            if (!card.users || card.users.length === 0) {
              rows.push([
                card.title,
                Math.round(Number(card.totalAmount) || 0),
                card.totalFormatted,
                card.rateLabel,
                card.customerCount !== undefined
                  ? `${card.customerCount} customers`
                  : "-",
                card.avgAmount !== undefined
                  ? `₹${Math.round(Number(card.avgAmount)).toLocaleString("en-IN")}`
                  : "-",
                "-",
                "No user records",
                0,
                "₹0",
              ]);
            } else {
              card.users.forEach((u, uIdx) => {
                rows.push([
                  card.title,
                  Math.round(Number(card.totalAmount) || 0),
                  card.totalFormatted,
                  card.rateLabel,
                  card.customerCount !== undefined
                    ? `${card.customerCount} customers`
                    : "-",
                  card.avgAmount !== undefined
                    ? `₹${Math.round(Number(card.avgAmount)).toLocaleString("en-IN")}`
                    : "-",
                  uIdx + 1,
                  u.name,
                  Math.round(Number(u.count) || 0),
                  `₹${Math.round(Number(u.count)).toLocaleString("en-IN")}`,
                ]);
              });
            }
          });
        } else {
          rows.push([
            "Division / Card",
            "Division Total (₹)",
            "Formatted Division Total",
            "Share / Rate",
            "User Rank",
            "Counsellor / User Name",
            "User Amount (₹)",
            "Formatted User Amount",
          ]);
          cards.forEach((card) => {
            if (!card.users || card.users.length === 0) {
              rows.push([
                card.title,
                Math.round(Number(card.totalAmount) || 0),
                card.totalFormatted,
                card.rateLabel,
                "-",
                "No user records",
                0,
                "₹0",
              ]);
            } else {
              card.users.forEach((u, uIdx) => {
                rows.push([
                  card.title,
                  Math.round(Number(card.totalAmount) || 0),
                  card.totalFormatted,
                  card.rateLabel,
                  uIdx + 1,
                  u.name,
                  Math.round(Number(u.count) || 0),
                  `₹${Math.round(Number(u.count)).toLocaleString("en-IN")}`,
                ]);
              });
            }
          });
        }
        rows.push([]);
      });

      // 7. Payment Verification & Audit Status
      rows.push(["7. PAYMENT VERIFICATION & AUDIT STATUS"]);
      rows.push([
        "Metric Name",
        "Raw Amount (₹)",
        "Formatted Amount",
        "Daily Average",
        "Status / Share",
      ]);
      rows.push([
        "Verified Payments",
        Math.round(Number(reportData.verified) || 0),
        `₹${Math.round(Number(reportData.verified)).toLocaleString("en-IN")}`,
        `₹${Math.round(Number(accountsAnalytics.verifiedDailyAvg)).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.verifiedPercent}% of Verified Pool`,
      ]);
      rows.push([
        "Need to Verify",
        Math.round(Number(reportData.need_to_verify) || 0),
        `₹${Math.round(Number(reportData.need_to_verify)).toLocaleString("en-IN")}`,
        `₹${Math.round(Number(accountsAnalytics.needToVerifyDailyAvg)).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.needToVerifyPercent}% Awaiting Review`,
      ]);
      rows.push([
        "Rejected Payments",
        Math.round(Number(reportData.rejected) || 0),
        `₹${Math.round(Number(reportData.rejected)).toLocaleString("en-IN")}`,
        `₹${Math.round(Number(accountsAnalytics.rejectedDailyAvg)).toLocaleString("en-IN")} / day`,
        `${accountsAnalytics.rejectedPercent}% Rejected`,
      ]);
      rows.push([]);

      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Accounts Report");

      const startDateStr = selectedDates?.[0]
        ? typeof selectedDates[0] === "string" && selectedDates[0].length === 10
          ? selectedDates[0]
          : moment(selectedDates[0]).format("YYYY-MM-DD")
        : "";
      const endDateStr = selectedDates?.[1]
        ? typeof selectedDates[1] === "string" && selectedDates[1].length === 10
          ? selectedDates[1]
          : moment(selectedDates[1]).format("YYYY-MM-DD")
        : "";
      const csvFileName =
        startDateStr && endDateStr
          ? `Accounts Report ${startDateStr} to ${endDateStr}.csv`
          : `Accounts Report.csv`;

      XLSX.writeFile(workbook, csvFileName);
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
          className="presales_printable_content"
        >
          {/* ====================================================================
              Accounts Analytics & Regional Distribution Sections (6 Metrics)
              1. Sale Volume Summary & Regional Distribution
              2. Collection Summary & Regional Distribution
              3. Pending Payment Summary & Regional Distribution
              4. New Payment Collection Summary & Regional Distribution
              5. Re-Payment Collection Summary & Regional Distribution
              6. Total Collection Summary & Regional Distribution
              ==================================================================== */}
          {ACCOUNTS_SECTIONS_CONFIG.map((sec, sIdx) => {
            const isSelectedRegHub =
              selectedRegionId == 3 ||
              String(selectedRegionId).toLowerCase() === "hub";
            const sectionTitle =
              selectedBranchId && !isSelectedRegHub
                ? `${sec.title} Summary`
                : selectedRegionId
                  ? isSelectedRegHub
                    ? `${sec.title} Summary & Regional Distribution`
                    : `Branch-Wise ${sec.title} Summary`
                  : `${sec.title} Summary & Regional Distribution`;
            const badgeText =
              selectedBranchId && !isSelectedRegHub
                ? "Region & Branch Divisions"
                : selectedRegionId
                  ? isSelectedRegHub
                    ? "Overall & Regional Divisions"
                    : "Overall & Branch Divisions"
                  : "Overall & Regional Divisions";
            const cards = buildRegionalCardsData(
              sec.metricKey,
              sec.totalAmount,
              sec.themeColor,
              sec.newKey,
            );

            return (
              <AccountsRegionalSection
                key={sec.id}
                title={sectionTitle}
                icon={sec.icon}
                badgeText={badgeText}
                badgeStyle={{ background: sec.badgeBg, color: sec.badgeColor }}
                cards={cards}
                themeColor={sec.themeColor}
                marginTop={sIdx === 0 ? 6 : 28}
              />
            );
          })}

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
                      title={`₹${Math.round(Number(reportData.verified)).toLocaleString("en-IN")}`}
                    >
                      ₹
                      {Math.round(Number(reportData.verified)).toLocaleString(
                        "en-IN",
                      )}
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
                      {Math.round(
                        Number(accountsAnalytics.verifiedDailyAvg || 0),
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
                      title={`₹${Math.round(Number(reportData.need_to_verify)).toLocaleString("en-IN")}`}
                    >
                      ₹
                      {Math.round(
                        Number(reportData.need_to_verify),
                      ).toLocaleString("en-IN")}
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
                      {Math.round(
                        Number(accountsAnalytics.needToVerifyDailyAvg || 0),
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
                      title={`₹${Math.round(Number(reportData.rejected)).toLocaleString("en-IN")}`}
                    >
                      ₹
                      {Math.round(Number(reportData.rejected)).toLocaleString(
                        "en-IN",
                      )}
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
                      {Math.round(
                        Number(accountsAnalytics.rejectedDailyAvg || 0),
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

      {/* Dedicated Off-Screen High-Resolution PDF Export Container */}
      <div
        ref={pdfExportRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "1120px",
          zIndex: -9999,
          pointerEvents: "none",
          visibility: isExporting ? "visible" : "hidden",
          opacity: isExporting ? 1 : 0,
          background: "#ffffff",
        }}
      >
        {isExporting && (
          <AccountsPdfExportTemplate
            reportData={reportData}
            accountsAnalytics={accountsAnalytics}
            selectedDates={selectedDates}
            convenienceFeesType={convenienceFeesType}
            selectedRegionId={selectedRegionId}
            selectedBranchId={selectedBranchId}
            regionOptions={regionOptions}
            filterBranchOptions={filterBranchOptions}
            ACCOUNTS_SECTIONS_CONFIG={ACCOUNTS_SECTIONS_CONFIG}
            buildRegionalCardsData={buildRegionalCardsData}
          />
        )}
      </div>
    </div>
  );
}
