import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { registerSessionExpiredHandler } from '../services/apiClient';
import { accountApi, adminApi, assistanceApi, authApi, commerceApi, listingApi } from '../services/api';
import { readStored, writeStored } from '../utils/storage';

export const AppContext = createContext(null);

const EMPTY_DATA = {
  currentUserId: null,
  users: [],
  categories: [],
  brands: [],
  vehicleCatalogue: [],
  fitments: [],
  listings: [],
  reviews: [],
  vehicles: [],
  wishlist: [],
  orders: [],
  notifications: [],
  partRequests: [],
  requestOffers: [],
  fraudFlags: [],
  auditLogs: [],
  vehicleRequests: [],
  cart: [],
};

const REFRESH_EVERY_MS = 30000;
const capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * Server data comes from one role-scoped snapshot (GET /bootstrap). Each action calls the API and
 * then reloads the snapshot, so the server stays the only place business rules are decided.
 */
export function AppProvider({ children }) {
  const [data, setData] = useState(EMPTY_DATA);
  const [status, setStatus] = useState('loading');
  const [toasts, setToasts] = useState([]);
  const [sessionExpiredBanner, setSessionExpiredBanner] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(() => readStored('sa_vehicle', null));
  const [compareIds, setCompareIds] = useState(() => readStored('sa_compare', []));
  const [guestCart, setGuestCart] = useState(() => readStored('sa_guest_cart', []));
  const latestRequest = useRef(0);
  const cartQueue = useRef(Promise.resolve());
  const cartVersion = useRef(0);
  const cartSaves = useRef(0);

  useEffect(() => writeStored('sa_vehicle', selectedVehicle), [selectedVehicle]);
  useEffect(() => writeStored('sa_compare', compareIds), [compareIds]);
  useEffect(() => writeStored('sa_guest_cart', guestCart), [guestCart]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  const dismissToast = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const refresh = useCallback(async () => {
    const ticket = ++latestRequest.current;
    const versionAtStart = cartVersion.current;
    const savingAtStart = cartSaves.current > 0;
    try {
      const snapshot = await accountApi.bootstrap();
      // A slower, older reply must not overwrite a newer one.
      if (ticket === latestRequest.current) {
        // This reply may predate a cart change that is still being saved; if so, keep the newer cart.
        const staleCart = savingAtStart || cartSaves.current > 0 || versionAtStart !== cartVersion.current;
        setData((prev) => (staleCart && prev.currentUserId === snapshot.currentUserId ? { ...snapshot, cart: prev.cart } : snapshot));
        setStatus('ready');
      }
      return snapshot;
    } catch (error) {
      setStatus((current) => (current === 'ready' ? current : 'error'));
      return null;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const currentUser = useMemo(() => data.users.find((u) => u.id === data.currentUserId) || null, [data]);

  // Pick up orders, offers and notifications created by other people.
  useEffect(() => {
    if (!currentUser?.id) return undefined;
    const tick = () => {
      if (!document.hidden) refresh();
    };
    const timer = setInterval(tick, REFRESH_EVERY_MS);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', tick);
    };
  }, [currentUser?.id, refresh]);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      setData((prev) => ({ ...prev, currentUserId: null }));
      setSessionExpiredBanner(true);
      addToast('Your session has expired. Please sign in again.', 'warning');
      refresh();
    });
  }, [addToast, refresh]);

  const userVehicles = useMemo(
    () => (currentUser ? data.vehicles.filter((v) => v.userId === currentUser.id) : []),
    [data.vehicles, currentUser]
  );

  useEffect(() => {
    if (currentUser && !selectedVehicle && userVehicles.length) {
      setSelectedVehicle(userVehicles.find((v) => v.isDefault) || userVehicles[0]);
    }
  }, [currentUser, userVehicles, selectedVehicle]);

  /** Runs an API call, reloads data, and turns failures into a toast plus { ok: false }. */
  const run = useCallback(
    async (call, { success, silent = false } = {}) => {
      try {
        const result = await call();
        await refresh();
        if (success) addToast(success, 'success');
        return { ...result, ok: true };
      } catch (error) {
        if (!silent && error.code !== 'SESSION_EXPIRED') addToast(error.message, 'error');
        await refresh();
        return { ok: false, message: error.message, code: error.code };
      }
    },
    [refresh, addToast]
  );

  // ---------------- Authentication (M1) ----------------
  const registerAccount = useCallback((form) => run(() => authApi.register(form), { silent: true }), [run]);
  const verifyEmailToken = useCallback(
    async (email, token) => {
      const res = await run(() => authApi.verifyEmail({ email, token }), { silent: true });
      return { ...res, expired: res.code === 'EXPIRED_TOKEN' };
    },
    [run]
  );
  const resendVerificationEmail = useCallback((email) => run(() => authApi.resendVerification(email)), [run]);
  const requestPasswordReset = useCallback((email) => run(() => authApi.forgotPassword(email), { silent: true }), [run]);
  const resetPasswordWithToken = useCallback(
    async (email, token, password) => {
      const res = await run(() => authApi.resetPassword({ email, token, password }), { silent: true });
      return { ...res, expired: res.code === 'EXPIRED_TOKEN' };
    },
    [run]
  );
  const changePassword = useCallback(
    (currentPassword, newPassword) => run(() => authApi.changePassword({ currentPassword, newPassword }), { success: 'Password changed.' }),
    [run]
  );

  const loginUser = useCallback(
    async ({ email, password }) => {
      try {
        const { user } = await authApi.login({ email, password });
        // Keep what the visitor put in the cart before signing in.
        if (guestCart.length) {
          const snapshot = await accountApi.bootstrap();
          const merged = [...snapshot.cart];
          guestCart.forEach((item) => {
            if (!merged.some((c) => c.listingId === item.listingId)) merged.push(item);
          });
          await commerceApi.saveCart(merged);
          setGuestCart([]);
        }
        await refresh();
        setSessionExpiredBanner(false);
        addToast(`Signed in as ${user.name}`, 'success');
        return { ok: true, user };
      } catch (error) {
        return { ok: false, code: error.code, message: error.message };
      }
    },
    [guestCart, refresh, addToast]
  );

  const logoutUser = useCallback(async () => {
    setData((prev) => ({ ...prev, currentUserId: null }));
    setSelectedVehicle(null);
    setCompareIds([]);
    await run(() => authApi.logout());
    addToast('You have been signed out.', 'info');
  }, [run, addToast]);

  const updateProfile = useCallback(
    (updates) => run(() => accountApi.updateProfile(updates), { success: 'Profile settings saved.' }),
    [run]
  );
  const enableSellerRole = useCallback(
    (form) => run(() => accountApi.enableSeller(form), { success: 'Seller role enabled.' }),
    [run]
  );
  const switchRole = useCallback(
    (role) => {
      if (!currentUser?.roles.includes(role)) return Promise.resolve({ ok: false });
      // Applied at once so route guards see the new role while the request is in flight.
      setData((prev) => ({ ...prev, users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, activeRole: role } : u)) }));
      return run(() => accountApi.switchRole(role), { success: `Switched to the ${capitalise(role)} portal.` });
    },
    [currentUser, run]
  );

  // ---------------- My Garage ----------------
  const addVehicle = useCallback(
    async (vehicle) => {
      const res = await run(() => accountApi.addVehicle(vehicle), { success: `${vehicle.make} ${vehicle.model} added to My Garage.` });
      if (res.ok) setSelectedVehicle(res.vehicle);
      return res;
    },
    [run]
  );
  const updateVehicle = useCallback(
    async (id, updates) => {
      const res = await run(() => accountApi.updateVehicle(id, updates), { success: 'Vehicle updated.' });
      if (res.ok && selectedVehicle?.id === id) setSelectedVehicle(res.vehicle);
      return res;
    },
    [run, selectedVehicle]
  );
  const deleteVehicle = useCallback(
    (id) => {
      if (selectedVehicle?.id === id) setSelectedVehicle(null);
      return run(() => accountApi.deleteVehicle(id), { success: 'Vehicle removed from My Garage.' });
    },
    [run, selectedVehicle]
  );
  const setDefaultVehicle = useCallback(
    async (id) => {
      const res = await run(() => accountApi.updateVehicle(id, { isDefault: true }), { success: 'Default vehicle updated.' });
      if (res.ok) setSelectedVehicle(res.vehicle);
      return res;
    },
    [run]
  );
  const submitVehicleAdditionRequest = useCallback(
    (form) => run(() => accountApi.requestVehicle(form), { success: 'Vehicle addition request sent to the administrator.' }),
    [run]
  );

  // ---------------- Seller listings (M2) ----------------
  const saveSellerListing = useCallback(
    (form, { isDraft = false, existingId = null } = {}) => {
      const body = { ...form, isDraft };
      return run(() => (existingId ? listingApi.update(existingId, body) : listingApi.create(body)));
    },
    [run]
  );
  const uploadListingImages = useCallback(
    async (files) => {
      try {
        return await listingApi.uploadImages(files);
      } catch (error) {
        addToast(error.message, 'error');
        return { ok: false, message: error.message };
      }
    },
    [addToast]
  );
  const updateListingLifecycle = useCallback(
    (id, action) => {
      const messages = {
        delete: 'Listing deleted.',
        pause: 'Listing paused.',
        reactivate: 'Listing is live again.',
        resubmit: 'Listing sent to the administrator for review.',
      };
      return run(() => (action === 'delete' ? listingApi.remove(id) : listingApi.lifecycle(id, action)), {
        success: messages[action],
      });
    },
    [run]
  );

  // ---------------- Cart, orders and reviews (M3) ----------------
  const cart = currentUser ? data.cart : guestCart;

  const saveCart = useCallback(
    (next) => {
      if (!currentUser) {
        setGuestCart(next);
        return;
      }
      cartVersion.current += 1;
      cartSaves.current += 1;
      setData((prev) => ({ ...prev, cart: next }));
      // Saved in order, so quick quantity clicks cannot arrive out of sequence.
      cartQueue.current = cartQueue.current
        .then(() => commerceApi.saveCart(next))
        .then(() => {
          cartSaves.current -= 1;
        })
        .catch((error) => {
          cartSaves.current -= 1;
          addToast(error.message, 'error');
          return refresh();
        });
    },
    [currentUser, addToast, refresh]
  );

  const addToCart = useCallback(
    (listingId, quantity = 1) => {
      const listing = data.listings.find((l) => l.id === listingId);
      if (!listing || listing.status !== 'Published') {
        addToast('This listing is currently unavailable.', 'error');
        return { ok: false };
      }
      if (listing.stock <= 0) {
        addToast('This item is out of stock.', 'error');
        return { ok: false };
      }
      if (listing.sellerId === currentUser?.id) {
        addToast('You cannot buy your own listing.', 'warning');
        return { ok: false };
      }
      const existing = cart.find((c) => c.listingId === listingId);
      const item = {
        listingId,
        quantity: Math.min(listing.stock, (existing?.quantity || 0) + quantity),
        priceSnapshot: listing.price,
      };
      saveCart(existing ? cart.map((c) => (c.listingId === listingId ? item : c)) : [...cart, item]);
      addToast(`Added "${listing.title}" to cart.`, 'success');
      return { ok: true };
    },
    [data.listings, cart, currentUser, saveCart, addToast]
  );

  const updateCartQuantity = useCallback(
    (listingId, quantity) => {
      const max = data.listings.find((l) => l.id === listingId)?.stock || 1;
      const safe = Math.max(1, Math.min(max, Number(quantity)));
      saveCart(cart.map((c) => (c.listingId === listingId ? { ...c, quantity: safe } : c)));
    },
    [data.listings, cart, saveCart]
  );
  const removeFromCart = useCallback((listingId) => saveCart(cart.filter((c) => c.listingId !== listingId)), [cart, saveCart]);
  const clearCart = useCallback(() => saveCart([]), [saveCart]);

  const createSandboxPayment = useCallback((amount) => run(() => commerceApi.createPayment(amount)), [run]);
  const confirmSandboxPayment = useCallback((id, outcome) => run(() => commerceApi.confirmPayment(id, outcome)), [run]);

  const placeOrder = useCallback(
    async ({ deliveryAddress, paymentMethod, paymentId, itemsToOrder = null }) => {
      await cartQueue.current;
      const items = (itemsToOrder || cart).map(({ listingId, quantity, priceSnapshot }) => ({
        listingId,
        quantity,
        priceSnapshot: priceSnapshot ?? data.listings.find((l) => l.id === listingId)?.price,
      }));
      return run(() => commerceApi.placeOrder({ deliveryAddress, paymentMethod, paymentId, items }), { silent: true });
    },
    [cart, data.listings, run]
  );

  const updateOrderStatus = useCallback(
    (orderId, nextStatus, _actorRole, reason = '') =>
      run(() => commerceApi.updateOrderStatus(orderId, { status: nextStatus, reason }), {
        success: `Order ${orderId} updated to ${nextStatus}.`,
      }),
    [run]
  );

  const submitReview = useCallback(
    ({ existingReviewId, orderId, orderItemId, productRating, sellerRating, comment }) => {
      const ratings = { productRating: Number(productRating), sellerRating: Number(sellerRating), comment };
      return run(
        () =>
          existingReviewId
            ? commerceApi.updateReview(existingReviewId, ratings)
            : commerceApi.createReview({ orderId, orderItemId, ...ratings }),
        { success: existingReviewId ? 'Review updated.' : 'Thank you! Your review has been published.' }
      );
    },
    [run]
  );

  // ---------------- Wishlist, comparison and part requests (M8, M9, M11) ----------------
  const toggleWishlist = useCallback(
    async (listingId) => {
      if (!currentUser) {
        addToast('Please sign in to save items to your wishlist.', 'warning');
        return { ok: false };
      }
      const res = await run(() => assistanceApi.toggleWishlist(listingId));
      if (res.ok) addToast(res.added ? 'Saved to wishlist with price-drop and availability alerts.' : 'Removed from wishlist.', 'success');
      return res;
    },
    [currentUser, run, addToast]
  );
  const updateWishlistAlertPrefs = useCallback(
    (id, prefs) => run(() => assistanceApi.updateWishlist(id, prefs), { success: 'Alert preferences updated.' }),
    [run]
  );

  const toggleCompare = useCallback(
    (listingId) => {
      if (compareIds.includes(listingId)) {
        setCompareIds(compareIds.filter((id) => id !== listingId));
        addToast('Removed from comparison list.', 'info');
      } else if (compareIds.length >= 4) {
        addToast('You can compare a maximum of 4 products at a time.', 'warning');
      } else {
        setCompareIds([...compareIds, listingId]);
        addToast('Added to comparison tray.', 'success');
      }
    },
    [compareIds, addToast]
  );
  const clearCompare = useCallback(() => setCompareIds([]), []);

  const createPartRequest = useCallback(
    async (form) => {
      const res = await run(() => assistanceApi.createRequest(form), { silent: true });
      if (res.ok) {
        addToast(`Part request ${res.request.id} posted and matched with ${res.request.matchedSellerIds.length} seller(s).`, 'success');
      }
      return res;
    },
    [run, addToast]
  );
  const submitRequestOffer = useCallback(
    ({ requestId, ...offer }) => run(() => assistanceApi.submitOffer(requestId, offer), { success: 'Response sent to the buyer.' }),
    [run]
  );
  const closePartRequest = useCallback(
    (id) => run(() => assistanceApi.closeRequest(id), { success: 'Part request closed.' }),
    [run]
  );

  // ---------------- Notifications ----------------
  const userNotifications = useMemo(
    () => (currentUser ? data.notifications.filter((n) => n.userId === currentUser.id) : []),
    [data.notifications, currentUser]
  );
  const unreadNotificationCount = userNotifications.filter((n) => !n.isRead).length;
  const markNotificationRead = useCallback((id) => run(() => accountApi.markNotificationRead(id)), [run]);
  const markAllNotificationsRead = useCallback(() => run(() => accountApi.markAllNotificationsRead()), [run]);

  // ---------------- Administration ----------------
  const adminUpdateUserStatus = useCallback(
    (userId, nextStatus, reason) =>
      run(() => adminApi.updateUserStatus(userId, { status: nextStatus, reason }), { success: `User status updated to ${nextStatus}.` }),
    [run]
  );
  const adminUpdateUserRoles = useCallback(
    (userId, roles, reason) => run(() => adminApi.updateUserRoles(userId, { roles, reason }), { success: 'User roles updated and logged.' }),
    [run]
  );
  const adminModerateListing = useCallback(
    (listingId, decision, reason) =>
      run(() => adminApi.moderateListing(listingId, { decision, reason }), { success: `${decision} recorded in the audit log.` }),
    [run]
  );

  const saveEntry = useCallback(
    (type, { id, ...body }, success) =>
      run(() => (id ? adminApi.updateEntry(type, id, body) : adminApi.createEntry(type, body)), { success }),
    [run]
  );
  const deleteEntry = useCallback(
    (type, id, success) => run(() => adminApi.deleteEntry(type, id), { success }),
    [run]
  );
  const adminSaveVehicleModel = useCallback((item) => saveEntry('vehicle-models', item, 'Vehicle catalogue updated.'), [saveEntry]);
  const adminDeleteVehicleModel = useCallback((id) => deleteEntry('vehicle-models', id, 'Vehicle entry deleted.'), [deleteEntry]);
  const adminSaveCategory = useCallback((item) => saveEntry('categories', item, 'Category saved.'), [saveEntry]);
  const adminDeleteCategory = useCallback((id) => deleteEntry('categories', id, 'Category deleted.'), [deleteEntry]);
  const adminSaveBrand = useCallback((item) => saveEntry('brands', item, 'Brand saved.'), [saveEntry]);
  const adminDeleteBrand = useCallback((id) => deleteEntry('brands', id, 'Brand deleted.'), [deleteEntry]);
  const adminSaveFitment = useCallback((item) => saveEntry('fitments', item, 'Fitment record saved.'), [saveEntry]);
  const adminDeleteFitment = useCallback((id) => deleteEntry('fitments', id, 'Fitment record deleted.'), [deleteEntry]);
  const adminResolveVehicleRequest = useCallback(
    (id, approve) =>
      run(() => adminApi.resolveVehicleRequest(id, approve), {
        success: approve ? 'Vehicle approved and added to the catalogue.' : 'Vehicle request declined.',
      }),
    [run]
  );

  const value = {
    ...data,
    cart,
    currentUser,
    userVehicles,
    sessionExpiredBanner,
    setSessionExpiredBanner,
    selectedVehicle,
    setSelectedVehicle,
    compareIds,
    userNotifications,
    unreadNotificationCount,
    toasts,
    addToast,
    dismissToast,
    refresh,
    registerAccount,
    verifyEmailToken,
    resendVerificationEmail,
    loginUser,
    logoutUser,
    requestPasswordReset,
    resetPasswordWithToken,
    changePassword,
    updateProfile,
    enableSellerRole,
    switchRole,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    setDefaultVehicle,
    submitVehicleAdditionRequest,
    saveSellerListing,
    uploadListingImages,
    updateListingLifecycle,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    createSandboxPayment,
    confirmSandboxPayment,
    placeOrder,
    updateOrderStatus,
    submitReview,
    toggleWishlist,
    updateWishlistAlertPrefs,
    toggleCompare,
    clearCompare,
    createPartRequest,
    submitRequestOffer,
    closePartRequest,
    markNotificationRead,
    markAllNotificationsRead,
    adminUpdateUserStatus,
    adminUpdateUserRoles,
    adminModerateListing,
    adminSaveVehicleModel,
    adminDeleteVehicleModel,
    adminResolveVehicleRequest,
    adminSaveCategory,
    adminDeleteCategory,
    adminSaveBrand,
    adminDeleteBrand,
    adminSaveFitment,
    adminDeleteFitment,
  };

  if (status !== 'ready') {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center" role="status">
        {status === 'loading' ? (
          <p className="text-sm text-[#64748B]">Loading SmartAutos…</p>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-[#243447]">Cannot reach the SmartAutos server.</p>
            <p className="text-xs text-[#64748B]">Start the backend, then try again.</p>
            <button type="button" className="btn-primary" onClick={() => { setStatus('loading'); refresh(); }}>
              Retry
            </button>
          </div>
        )}
      </div>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
