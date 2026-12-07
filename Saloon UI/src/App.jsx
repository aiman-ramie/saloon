import React, { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useOutletContext } from "react-router-dom";
import AuthLayout from "./layout/AuthLayout.jsx";
import MainLayout from "./layout/MainLayout.jsx";
import UsersPage from "./administration/users.jsx";
import RolesPage from "./administration/roles.jsx";
import { PageLoader } from "./layout/PageLoading.jsx";
import RequireAuth from "./auth/RequireAuth.jsx";
import LoginPage from "./auth/login.jsx";
import DashboardPage from "./front-desk-and-customers/receptionistDashboard.jsx";
import AppointmentsPage from "./front-desk-and-customers/bookingsAndAppointments.jsx";
import AddCustomerPage from "./front-desk-and-customers/addCustomer.jsx";
import AssignServicesPage from "./front-desk-and-customers/assignServices.jsx";
import BookServicePage from "./front-desk-and-customers/bookService.jsx";
import CheckoutPage from "./front-desk-and-customers/checkout.jsx";
import CustomerDirectoryPage from "./front-desk-and-customers/customerDirectory.jsx";
import CustomerHistoryPage from "./front-desk-and-customers/customerHistory.jsx";
import LiveFloorPage from "./front-desk-and-customers/liveFloor.jsx";
import RemindersPage from "./front-desk-and-customers/reminders.jsx";
import ServiceTicketsPage from "./front-desk-and-customers/serviceTickets.jsx";
import WalkInCheckInPage from "./front-desk-and-customers/walkInCheckIn.jsx";
import WalkInDetailsPage from "./front-desk-and-customers/walkInDetails.jsx";
import KeyboardShortcutsPage from "./help/keyboardShortcuts.jsx";
import AttendancePage from "./employees-and-hr/attendance.jsx";
import AttendanceFormPage from "./employees-and-hr/attendanceForm.jsx";
import EmployeeFormPage from "./employees-and-hr/employeeForm.jsx";
import EmployeeProfilePage from "./employees-and-hr/employeeProfile.jsx";
import EmployeesPage from "./employees-and-hr/employees.jsx";
import LeaveFormPage from "./employees-and-hr/leaveForm.jsx";
import LeavesPage from "./employees-and-hr/leaves.jsx";
import ReceptionistPasswordFormPage from "./employees-and-hr/receptionistPasswordForm.jsx";
import SalaryPaymentFormPage from "./employees-and-hr/salaryPaymentForm.jsx";
import ShiftFormPage from "./employees-and-hr/shiftForm.jsx";
import ShiftsPage from "./employees-and-hr/shifts.jsx";
import UpdateSalaryFormPage from "./employees-and-hr/updateSalaryForm.jsx";
import CloseDayFormPage from "./finance-and-reports/closeDayForm.jsx";
import DailyClosingPage from "./finance-and-reports/dailyClosing.jsx";
import ExpenseCorrectionFormPage from "./finance-and-reports/expenseCorrectionForm.jsx";
import ExpenseDetailPage from "./finance-and-reports/expenseDetail.jsx";
import ExpenseFormPage from "./finance-and-reports/expenseForm.jsx";
import ExpensesRegisterPage from "./finance-and-reports/expensesRegister.jsx";
import FinancialInventoryReportsPage from "./finance-and-reports/financialInventoryReports.jsx";
import FinanceOverviewPage from "./finance-and-reports/financeOverview.jsx";
import OpeningFloatFormPage from "./finance-and-reports/openingFloatForm.jsx";
import PreviousCloseDetailPage from "./finance-and-reports/previousCloseDetail.jsx";
import SalesCollectionsReportPage from "./finance-and-reports/salesCollectionsReport.jsx";
import ServiceEmployeeReportsPage from "./finance-and-reports/serviceEmployeeReports.jsx";
import ServiceCatalogPage from "./services-and-inventory/serviceCatalog.jsx";
import InventoryProductsPage from "./services-and-inventory/inventoryProducts.jsx";
import CreateServicePage from "./services-and-inventory/createService.jsx";
import InventoryOverviewPage from "./services-and-inventory/inventoryOverview.jsx";
import ProductDetailPage from "./services-and-inventory/productDetail.jsx";
import ProductFormPage from "./services-and-inventory/productForm.jsx";
import ReceiveStockFormPage from "./services-and-inventory/receiveStockForm.jsx";
import StockCorrectionsPage from "./services-and-inventory/stockCorrections.jsx";
import StockHistoryPage from "./services-and-inventory/stockHistory.jsx";

const ChairFormPage = lazy(() => import("./salon-settings/chairForm.jsx"));
const ChairsManagementPage = lazy(() => import("./salon-settings/chairsManagement.jsx"));
const HolidayFormPage = lazy(() => import("./salon-settings/holidayForm.jsx"));
const HolidaysClosuresPage = lazy(() => import("./salon-settings/holidaysClosures.jsx"));
const OpeningHoursPage = lazy(() => import("./salon-settings/openingHours.jsx"));
const OpeningHoursFormPage = lazy(() => import("./salon-settings/openingHoursForm.jsx"));
const SalonLogoUploadFormPage = lazy(() => import("./salon-settings/salonLogoUploadForm.jsx"));
const SalonProfileEditFormPage = lazy(() => import("./salon-settings/salonProfileEditForm.jsx"));
const SalonThemeSettingsPage = lazy(() => import("./salon-settings/salonThemeSettings.jsx"));
const SubscriptionDetailsPage = lazy(() => import("./salon-settings/subscriptionDetails.jsx"));
const SalonProfilePage = lazy(() => import("./salon-settings/salonProfile.jsx"));
const CreateSalonAdminPage = lazy(() => import("./super-admin/createSalonAdmin.jsx"));
const CreateSalonPage = lazy(() => import("./super-admin/createSalon.jsx"));
const PlatformDashboardPage = lazy(() => import("./super-admin/platformDashboard.jsx"));
const RegisteredSalonsPage = lazy(() => import("./super-admin/registeredSalons.jsx"));
const RenewSubscriptionPage = lazy(() => import("./super-admin/renewSubscription.jsx"));
const SalonDetailsPage = lazy(() => import("./super-admin/salonDetails.jsx"));

const dashboardPath = "/front-desk-and-customers/receptionist-dashboard";

function SalonSettingsRoute() {
  const outletContext = useOutletContext();
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet context={outletContext} />
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<RequireAuth />}>
          <Route element={<MainLayout />}>
            <Route index element={<Navigate to={dashboardPath} replace />} />
            <Route path="dashboard" element={<Navigate to={dashboardPath} replace />} />
            <Route path="front-desk-and-customers">
              <Route path="receptionist-dashboard" element={<DashboardPage />} />
              <Route path="bookings-and-appointments" element={<AppointmentsPage />} />
              <Route path="appointments-and-reminders" element={<RemindersPage />} />
              <Route path="chairs-and-live-floor" element={<LiveFloorPage />} />
              <Route path="walk-in-check-in" element={<WalkInCheckInPage />} />
              <Route path="walk-in-details" element={<WalkInDetailsPage />} />
              <Route path="customer-directory" element={<CustomerDirectoryPage />} />
              <Route path="customer-directory-and-add-customer" element={<Navigate to="/front-desk-and-customers/customer-directory" replace />} />
              <Route path="add-customer" element={<AddCustomerPage />} />
              <Route path="customer-history/:customerId" element={<CustomerHistoryPage />} />
              <Route path="book-a-service" element={<BookServicePage />} />
              <Route path="assign-services-and-chair" element={<AssignServicesPage />} />
              <Route path="service-ticket-and-checkout" element={<ServiceTicketsPage />} />
              <Route path="checkout-form" element={<CheckoutPage />} />
            </Route>
            <Route path="services-and-inventory">
              <Route path="service-catalog" element={<ServiceCatalogPage />} />
              <Route path="create-service" element={<CreateServicePage />} />
              <Route path="inventory-products" element={<InventoryProductsPage />} />
              <Route path="inventory-overview" element={<InventoryOverviewPage />} />
              <Route path="product-detail/:productId" element={<ProductDetailPage />} />
              <Route path="product-form" element={<ProductFormPage />} />
              <Route path="receive-stock-form" element={<ReceiveStockFormPage />} />
              <Route path="stock-corrections" element={<StockCorrectionsPage />} />
              <Route path="stock-history" element={<StockHistoryPage />} />
            </Route>
            <Route path="employees-and-hr">
              <Route path="employee-directory" element={<EmployeesPage />} />
              <Route path="employee-form" element={<EmployeeFormPage />} />
              <Route path="employee-profile/:employeeId" element={<EmployeeProfilePage />} />
              <Route path="attendance-register" element={<AttendancePage />} />
              <Route path="attendance-form" element={<AttendanceFormPage />} />
              <Route path="leaves-and-availability" element={<LeavesPage />} />
              <Route path="leave-form" element={<LeaveFormPage />} />
              <Route path="shifts-and-work-schedule" element={<ShiftsPage />} />
              <Route path="shift-form" element={<ShiftFormPage />} />
              <Route path="salary-payment-form" element={<SalaryPaymentFormPage />} />
              <Route path="update-salary-form" element={<UpdateSalaryFormPage />} />
              <Route path="receptionist-password-form" element={<ReceptionistPasswordFormPage />} />
            </Route>
            <Route path="finance-and-reports">
              <Route path="finance-overview" element={<FinanceOverviewPage />} />
              <Route path="daily-closing" element={<DailyClosingPage />} />
              <Route path="close-day" element={<CloseDayFormPage />} />
              <Route path="opening-float" element={<OpeningFloatFormPage />} />
              <Route path="previous-close/:closingId" element={<PreviousCloseDetailPage />} />
              <Route path="expenses-register" element={<ExpensesRegisterPage />} />
              <Route path="expense-form" element={<ExpenseFormPage />} />
              <Route path="expense-detail/:expenseId" element={<ExpenseDetailPage />} />
              <Route path="expense-correction-form/:expenseId" element={<ExpenseCorrectionFormPage />} />
              <Route path="sales-and-collections-report" element={<SalesCollectionsReportPage />} />
              <Route path="service-and-employee-reports" element={<ServiceEmployeeReportsPage />} />
              <Route path="financial-and-inventory-reports" element={<FinancialInventoryReportsPage />} />
            </Route>
            <Route path="salon-settings" element={<SalonSettingsRoute />}>
              <Route index element={<Navigate to="salon-profile" replace />} />
              <Route path="salon-profile" element={<SalonProfilePage />} />
              <Route path="salon-profile-edit" element={<SalonProfileEditFormPage />} />
              <Route path="salon-logo-upload" element={<SalonLogoUploadFormPage />} />
              <Route path="theme-and-colors" element={<SalonThemeSettingsPage />} />
              <Route path="chairs-management" element={<ChairsManagementPage />} />
              <Route path="chair-form" element={<ChairFormPage />} />
              <Route path="opening-hours" element={<OpeningHoursPage />} />
              <Route path="opening-hours-form" element={<OpeningHoursFormPage />} />
              <Route path="holidays-and-closures" element={<HolidaysClosuresPage />} />
              <Route path="holiday-form" element={<HolidayFormPage />} />
              <Route path="subscription-details" element={<SubscriptionDetailsPage />} />
            </Route>
            <Route path="super-admin">
              <Route index element={<Navigate to="platform-dashboard" replace />} />
              <Route path="platform-dashboard" element={
                <Suspense fallback={<PageLoader />}>
                  <PlatformDashboardPage />
                </Suspense>
              } />
              <Route path="registered-salons" element={
                <Suspense fallback={<PageLoader />}>
                  <RegisteredSalonsPage />
                </Suspense>
              } />
              <Route path="salon-details/:salonId" element={
                <Suspense fallback={<PageLoader />}>
                  <SalonDetailsPage />
                </Suspense>
              } />
              <Route path="create-salon-admin" element={
                <Suspense fallback={<PageLoader />}>
                  <CreateSalonAdminPage />
                </Suspense>
              } />
              <Route path="create-salon" element={
                <Suspense fallback={<PageLoader />}>
                  <CreateSalonPage />
                </Suspense>
              } />
              <Route path="renew-subscription/:salonId" element={
                <Suspense fallback={<PageLoader />}>
                  <RenewSubscriptionPage />
                </Suspense>
              } />
            </Route>
            <Route path="help/keyboard-shortcuts" element={<KeyboardShortcutsPage />} />
            <Route path="administration/users" element={<UsersPage />} />
            <Route path="administration/roles" element={<RolesPage />} />
            <Route path="hr/employees" element={<Navigate to="/employees-and-hr/employee-directory" replace />} />
            <Route path="hr/attendance" element={<Navigate to="/employees-and-hr/attendance-register" replace />} />
          </Route>
          <Route path="*" element={<Navigate to={dashboardPath} replace />} />
        </Route>
        <Route element={<AuthLayout />}>
          <Route path="auth/login" element={<LoginPage />} />
          <Route path="login" element={<Navigate to="/auth/login" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
