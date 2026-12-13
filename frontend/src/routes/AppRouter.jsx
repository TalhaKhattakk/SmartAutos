import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';

// Eagerly loaded critical entry pages
import { HomePage } from '../pages/public/HomePage';
import { ShopPage } from '../pages/public/ShopPage';

// Route-based lazy chunks
const CategoriesPage = lazy(() => import('../pages/public/CategoriesPage').then((m) => ({ default: m.CategoriesPage })));
const ProductDetailPage = lazy(() => import('../pages/public/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const AboutPage = lazy(() => import('../pages/public/SupportPages').then((m) => ({ default: m.AboutPage })));
const HelpPage = lazy(() => import('../pages/public/SupportPages').then((m) => ({ default: m.HelpPage })));
const PrivacyPage = lazy(() => import('../pages/public/SupportPages').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('../pages/public/SupportPages').then((m) => ({ default: m.TermsPage })));
const UnauthorizedPage = lazy(() => import('../pages/public/SupportPages').then((m) => ({ default: m.UnauthorizedPage })));
const NotFoundPage = lazy(() => import('../pages/public/SupportPages').then((m) => ({ default: m.NotFoundPage })));

const LoginPage = lazy(() => import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const VerifyEmailPage = lazy(() => import('../pages/auth/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));

const BuyerOverviewPage = lazy(() => import('../pages/buyer/BuyerOverviewPage').then((m) => ({ default: m.BuyerOverviewPage })));
const ProfileSettingsPage = lazy(() => import('../pages/buyer/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage })));
const MyGaragePage = lazy(() => import('../pages/buyer/MyGaragePage').then((m) => ({ default: m.MyGaragePage })));
const CompatibilityPage = lazy(() => import('../pages/buyer/CompatibilityPage').then((m) => ({ default: m.CompatibilityPage })));
const CartPage = lazy(() => import('../pages/buyer/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('../pages/buyer/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const OrdersListPage = lazy(() => import('../pages/buyer/OrdersPages').then((m) => ({ default: m.OrdersListPage })));
const OrderDetailsPage = lazy(() => import('../pages/buyer/OrdersPages').then((m) => ({ default: m.OrderDetailsPage })));
const OrderConfirmationPage = lazy(() => import('../pages/buyer/OrdersPages').then((m) => ({ default: m.OrderConfirmationPage })));
const WishlistPage = lazy(() => import('../pages/buyer/WishlistPage').then((m) => ({ default: m.WishlistPage })));
const ComparePage = lazy(() => import('../pages/buyer/ComparePage').then((m) => ({ default: m.ComparePage })));
const MyRequestsPage = lazy(() => import('../pages/buyer/PartRequestsPages').then((m) => ({ default: m.MyRequestsPage })));
const NewPartRequestPage = lazy(() => import('../pages/buyer/PartRequestsPages').then((m) => ({ default: m.NewPartRequestPage })));
const RequestDetailPage = lazy(() => import('../pages/buyer/PartRequestsPages').then((m) => ({ default: m.RequestDetailPage })));
const CarAdvisorPage = lazy(() => import('../pages/buyer/CarAdvisorPage').then((m) => ({ default: m.CarAdvisorPage })));
const NotificationsPage = lazy(() => import('../pages/buyer/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));

const SellerDashboardPage = lazy(() => import('../pages/seller/SellerDashboardPage').then((m) => ({ default: m.SellerDashboardPage })));
const SellerListingsPage = lazy(() => import('../pages/seller/SellerListingsPage').then((m) => ({ default: m.SellerListingsPage })));
const SellerListingDetailPage = lazy(() => import('../pages/seller/SellerListingsPage').then((m) => ({ default: m.SellerListingDetailPage })));
const SellerListingFormPage = lazy(() => import('../pages/seller/SellerListingFormPage').then((m) => ({ default: m.SellerListingFormPage })));
const SellerOrdersPage = lazy(() => import('../pages/seller/SellerOrdersPages').then((m) => ({ default: m.SellerOrdersPage })));
const SellerOrderDetailPage = lazy(() => import('../pages/seller/SellerOrdersPages').then((m) => ({ default: m.SellerOrderDetailPage })));
const SellerRequestsPage = lazy(() => import('../pages/seller/SellerRequestsPages').then((m) => ({ default: m.SellerRequestsPage })));
const SellerRequestDetailPage = lazy(() => import('../pages/seller/SellerRequestsPages').then((m) => ({ default: m.SellerRequestDetailPage })));

const AdminOverviewPage = lazy(() => import('../pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })));
const AdminReportsPage = lazy(() => import('../pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminReportsPage })));
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPages').then((m) => ({ default: m.AdminUsersPage })));
const AdminUserDetailPage = lazy(() => import('../pages/admin/AdminUsersPages').then((m) => ({ default: m.AdminUserDetailPage })));
const AdminListingsPage = lazy(() => import('../pages/admin/AdminListingsPage').then((m) => ({ default: m.AdminListingsPage })));
const AdminModerationQueuePage = lazy(() => import('../pages/admin/AdminModerationPages').then((m) => ({ default: m.AdminModerationQueuePage })));
const AdminModerationDetailPage = lazy(() => import('../pages/admin/AdminModerationPages').then((m) => ({ default: m.AdminModerationDetailPage })));
const AdminVehiclesPage = lazy(() => import('../pages/admin/AdminCataloguePages').then((m) => ({ default: m.AdminVehiclesPage })));
const AdminCategoriesPage = lazy(() => import('../pages/admin/AdminCataloguePages').then((m) => ({ default: m.AdminCategoriesPage })));
const AdminBrandsPage = lazy(() => import('../pages/admin/AdminCataloguePages').then((m) => ({ default: m.AdminBrandsPage })));
const AdminFitmentPage = lazy(() => import('../pages/admin/AdminCataloguePages').then((m) => ({ default: m.AdminFitmentPage })));
const AdminAiMonitoringPage = lazy(() => import('../pages/admin/AdminAiMonitoringPage').then((m) => ({ default: m.AdminAiMonitoringPage })));
const AdminAuditLogPage = lazy(() => import('../pages/admin/AdminAuditLogPage').then((m) => ({ default: m.AdminAuditLogPage })));

function LoadingFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#FAF8F3] p-8">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#DCE5EE] border-t-[#28566A]" />
        <p className="mt-3 text-xs font-medium text-[#64748B]">Loading SmartAutos...</p>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/category/:slug" element={<ShopPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        {/* Buyer & Shared Shopping Routes */}
        <Route path="/compatibility/:productId" element={<CompatibilityPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/advisor" element={<CarAdvisorPage />} />
        <Route path="/requests/new" element={<NewPartRequestPage />} />

        <Route path="/account" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><BuyerOverviewPage /></ProtectedRoute>} />
        <Route path="/account/profile" element={<ProtectedRoute allowedRoles={['buyer', 'seller', 'administrator']}><ProfileSettingsPage /></ProtectedRoute>} />
        <Route path="/garage" element={<ProtectedRoute allowedRoles={['buyer']}><MyGaragePage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><CheckoutPage /></ProtectedRoute>} />
        <Route path="/order-confirmation/:id" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><OrderConfirmationPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><OrdersListPage /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><OrderDetailsPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><WishlistPage /></ProtectedRoute>} />
        <Route path="/requests" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><MyRequestsPage /></ProtectedRoute>} />
        <Route path="/requests/:id" element={<ProtectedRoute allowedRoles={['buyer', 'seller']}><RequestDetailPage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute allowedRoles={['buyer', 'seller', 'administrator']}><NotificationsPage /></ProtectedRoute>} />

        {/* Seller Routes */}
        <Route path="/seller" element={<ProtectedRoute allowedRoles={['seller']}><SellerDashboardPage /></ProtectedRoute>} />
        <Route path="/seller/listings" element={<ProtectedRoute allowedRoles={['seller']}><SellerListingsPage /></ProtectedRoute>} />
        <Route path="/seller/listings/new" element={<ProtectedRoute allowedRoles={['seller']}><SellerListingFormPage /></ProtectedRoute>} />
        <Route path="/seller/listings/:id/edit" element={<ProtectedRoute allowedRoles={['seller']}><SellerListingFormPage /></ProtectedRoute>} />
        <Route path="/seller/listings/:id" element={<ProtectedRoute allowedRoles={['seller']}><SellerListingDetailPage /></ProtectedRoute>} />
        <Route path="/seller/orders" element={<ProtectedRoute allowedRoles={['seller']}><SellerOrdersPage /></ProtectedRoute>} />
        <Route path="/seller/orders/:id" element={<ProtectedRoute allowedRoles={['seller']}><SellerOrderDetailPage /></ProtectedRoute>} />
        <Route path="/seller/requests" element={<ProtectedRoute allowedRoles={['seller']}><SellerRequestsPage /></ProtectedRoute>} />
        <Route path="/seller/requests/:id" element={<ProtectedRoute allowedRoles={['seller']}><SellerRequestDetailPage /></ProtectedRoute>} />
        <Route path="/seller/notifications" element={<ProtectedRoute allowedRoles={['seller']}><NotificationsPage /></ProtectedRoute>} />
        <Route path="/seller/profile" element={<ProtectedRoute allowedRoles={['seller']}><ProfileSettingsPage /></ProtectedRoute>} />

        {/* Administrator Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['administrator']}><AdminOverviewPage /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['administrator']}><AdminUsersPage /></ProtectedRoute>} />
        <Route path="/admin/users/:id" element={<ProtectedRoute allowedRoles={['administrator']}><AdminUserDetailPage /></ProtectedRoute>} />
        <Route path="/admin/listings" element={<ProtectedRoute allowedRoles={['administrator']}><AdminListingsPage /></ProtectedRoute>} />
        <Route path="/admin/moderation" element={<ProtectedRoute allowedRoles={['administrator']}><AdminModerationQueuePage /></ProtectedRoute>} />
        <Route path="/admin/moderation/:id" element={<ProtectedRoute allowedRoles={['administrator']}><AdminModerationDetailPage /></ProtectedRoute>} />
        <Route path="/admin/catalogue/vehicles" element={<ProtectedRoute allowedRoles={['administrator']}><AdminVehiclesPage /></ProtectedRoute>} />
        <Route path="/admin/catalogue/categories" element={<ProtectedRoute allowedRoles={['administrator']}><AdminCategoriesPage /></ProtectedRoute>} />
        <Route path="/admin/catalogue/brands" element={<ProtectedRoute allowedRoles={['administrator']}><AdminBrandsPage /></ProtectedRoute>} />
        <Route path="/admin/fitment" element={<ProtectedRoute allowedRoles={['administrator']}><AdminFitmentPage /></ProtectedRoute>} />
        <Route path="/admin/ai-monitoring" element={<ProtectedRoute allowedRoles={['administrator']}><AdminAiMonitoringPage /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['administrator']}><AdminReportsPage /></ProtectedRoute>} />
        <Route path="/admin/audit-log" element={<ProtectedRoute allowedRoles={['administrator']}><AdminAuditLogPage /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['administrator']}><ProfileSettingsPage /></ProtectedRoute>} />

        {/* System Status Routes */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
