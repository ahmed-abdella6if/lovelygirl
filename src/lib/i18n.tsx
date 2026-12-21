import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang } from './types';
import { initialLang, isAdminPath, readPick, savePick, syncUrl } from './langUrl';

const en = {
  // nav
  'nav.home': 'Home', 'nav.shop': 'Shop', 'nav.bundles': 'Bundles', 'nav.about': 'About us', 'nav.contact': 'Contact', 'nav.faq': 'FAQ',
  'nav.search': 'Search', 'nav.account': 'Track order', 'nav.cart': 'Cart', 'nav.wishlist': 'Wishlist', 'nav.menu': 'Menu',
  'nav.close': 'Close', 'lang.switch': 'عربي',
  // common
  'common.shopNow': 'Shop now', 'common.viewAll': 'View all', 'common.addToCart': 'Add to cart', 'common.viewDetails': 'See details', 'common.added': 'Added to your bag ✿',
  'common.buyNow': 'Buy now', 'common.outOfStock': 'Sold out', 'common.inStock': 'In stock', 'common.lowStock': 'Only {n} left',
  'common.off': '{n}% off', 'common.loading': 'Loading…', 'common.error': 'Something went wrong. Please try again.',
  'common.retry': 'Try again', 'common.back': 'Back', 'common.save': 'Save', 'common.cancel': 'Cancel', 'common.quantity': 'Quantity',
  'common.free': 'Free', 'common.days': 'days', 'common.chooseOption': 'Choose an option', 'common.new': 'New',
  'common.sale': 'Sale', 'common.wishlistAdd': 'Add to wishlist', 'common.wishlistRemove': 'Remove from wishlist',
  'common.whatsappUs': 'Chat on WhatsApp', 'common.required': 'Required', 'common.optional': 'optional',
  // home
  'home.subscribe': 'Subscribe', 'home.emailPlaceholder': 'Your email', 'home.subscribed': 'You are on the list! 💌',
  'home.followUs': 'Follow us', 'home.reviewsEmpty': 'Be the first to share your glow story!',
  'home.countdown': 'Ends in', 'home.d': 'd', 'home.h': 'h', 'home.m': 'm', 'home.s': 's',
  // shop
  'shop.title': 'Shop all', 'shop.subtitle': 'Every essential, zero overwhelm.', 'shop.search': 'Search products…',
  'shop.categories': 'Categories', 'shop.all': 'All', 'shop.price': 'Price', 'shop.min': 'Min', 'shop.max': 'Max',
  'shop.sort': 'Sort by', 'shop.sort.featured': 'Featured', 'shop.sort.newest': 'Newest', 'shop.sort.priceAsc': 'Price: low to high',
  'shop.sort.priceDesc': 'Price: high to low', 'shop.sort.popular': 'Most popular', 'shop.bestSellers': 'Best sellers',
  'shop.onSale': 'On sale', 'shop.inStockOnly': 'In stock', 'shop.filters': 'Filters', 'shop.clear': 'Clear all',
  'shop.results': '{n} products', 'shop.empty': 'No products match your filters.', 'shop.apply': 'Show results',
  // product
  'product.description': 'Description', 'product.ingredients': 'Ingredients', 'product.benefits': 'Benefits',
  'product.howToUse': 'How to use', 'product.skinTypes': 'Suitable for', 'product.details': 'Details',
  'product.reviews': 'Reviews', 'product.related': 'You might also love', 'product.writeReview': 'Write a review',
  'product.yourName': 'Your name', 'product.yourReview': 'Your review', 'product.rating': 'Rating',
  'product.submitReview': 'Submit review', 'product.reviewThanks': 'Thank you! Your review will appear after approval.',
  'product.noReviews': 'No reviews yet.', 'product.size': 'Size', 'product.notFound': 'This product is no longer available.',
  'product.share': 'Share', 'product.sku': 'SKU', 'product.save': 'You save {n}',
  'skin.all': 'All skin types', 'skin.dry': 'Dry', 'skin.oily': 'Oily', 'skin.combination': 'Combination',
  'skin.sensitive': 'Sensitive', 'skin.normal': 'Normal', 'skin.acne': 'Acne-prone', 'skin.mature': 'Mature',
  // cart
  'cart.title': 'Your bag', 'cart.empty': 'Your bag is feeling a little empty', 'cart.emptySub': 'Let’s find your next glow essential.',
  'cart.subtotal': 'Subtotal', 'cart.discount': 'Discount', 'cart.coupon': 'Coupon code', 'cart.apply': 'Apply',
  'cart.remove': 'Remove', 'cart.shipping': 'Shipping', 'cart.shippingAtCheckout': 'Calculated at checkout', 'cart.tax': 'Tax',
  'cart.total': 'Total', 'cart.checkout': 'Checkout', 'cart.continue': 'Continue shopping', 'cart.viewCart': 'View bag',
  'cart.freeShippingLeft': 'You are {amount} away from free shipping!', 'cart.freeShippingUnlocked': 'Yay! Free shipping unlocked 🎉',
  'cart.couponApplied': 'Coupon {code} applied', 'cart.couponRemove': 'Remove coupon', 'cart.youSave': 'You save',
  'cart.stockIssue': 'Some items changed — please review your bag.',
  // checkout
  'checkout.title': 'Checkout', 'checkout.contact': 'Your details', 'checkout.delivery': 'Delivery address',
  'checkout.payment': 'Payment', 'checkout.summary': 'Order summary', 'checkout.fullName': 'Full name',
  'checkout.phone': 'Mobile number', 'checkout.phoneNote': 'Please enter your WhatsApp number — we use it to contact you about your order.', 'checkout.email': 'Email', 'checkout.governorate': 'Governorate',
  'checkout.city': 'City / Area', 'checkout.selectGovernorate': 'Select governorate', 'checkout.selectArea': 'Select area',
  'checkout.address': 'Detailed address', 'checkout.addressHint': 'Street, building, floor, apartment, landmark',
  'checkout.notes': 'Additional notes', 'checkout.cod': 'Cash on delivery', 'checkout.paymob': 'Pay online',
  'checkout.place': 'Place order', 'checkout.payNow': 'Continue to secure payment', 'checkout.placing': 'Placing your order…',
  'checkout.secure': 'Your information is protected and only used to deliver your order.',
  'product.bundleInside': "What's inside", 'product.bundleWorth': 'Worth {amount} bought separately', 'product.bundleSave': 'You save {amount}',
  'checkout.agree': 'By placing your order you agree to our', 'checkout.and': 'and', 'policy.terms': 'Terms', 'policy.privacy': 'Privacy Policy', 'policy.returns': 'Returns & Refunds', 'checkout.eta': 'Estimated delivery: {eta}',
  'checkout.noMethods': 'Ordering is temporarily unavailable. Please contact us on WhatsApp.',
  'checkout.closed': 'The store is not accepting orders right now.',
  // errors
  'err.INVALID_PHONE': 'Please enter a valid Egyptian mobile number (e.g. 01xxxxxxxxx).',
  'err.INVALID_NAME': 'Please enter your full name.', 'err.INVALID_ADDRESS': 'Please enter your detailed address.',
  'err.INVALID_EMAIL': 'Please enter a valid email.', 'err.INVALID_GOVERNORATE': 'Please choose your governorate.',
  'err.INVALID_AREA': 'Please choose your area.', 'err.INVALID_CITY': 'Please enter your city / area.',
  'err.CART_INVALID': 'Some items in your bag are unavailable or out of stock. Please review your bag.',
  'err.COUPON_INVALID': 'This coupon can’t be applied.', 'err.COUPON_NOT_FOUND': 'Coupon not found.',
  'err.COUPON_EXPIRED': 'This coupon has expired.', 'err.COUPON_NOT_STARTED': 'This coupon is not active yet.',
  'err.COUPON_USAGE_LIMIT': 'This coupon has reached its usage limit.', 'err.COUPON_MIN_ORDER': 'Your order doesn’t meet this coupon’s minimum.',
  'err.COUPON_CUSTOMER_LIMIT': 'You have already used this coupon.', 'err.PAYMENT_METHOD_DISABLED': 'This payment method is currently unavailable.',
  'err.STORE_CLOSED': 'The store is not accepting orders right now.', 'err.RATE_LIMITED': 'Too many attempts. Please wait a few minutes.',
  'err.PAYMENT_INIT_FAILED': 'We couldn’t start the online payment. Your order was saved — please try again or choose cash on delivery.',
  'err.EMPTY_CART': 'Your bag is empty.', 'err.INSUFFICIENT_STOCK': 'Only {n} available.', 'err.PRODUCT_UNAVAILABLE': 'No longer available.',
  'err.VARIANT_REQUIRED': 'Please choose a size.',
  // order
  'order.thanks': 'Thank you, {name}!', 'order.placed': 'Your order is placed 💋', 'order.number': 'Order number',
  'order.status': 'Order status', 'order.paymentMethod': 'Payment method', 'order.paymentStatus': 'Payment status',
  'order.deliverTo': 'Delivering to', 'order.items': 'Items', 'order.whatsapp': 'Questions? Message us on WhatsApp',
  'order.paymentPending': 'We’re waiting for confirmation from Paymob. This page will update automatically.',
  'order.paymentConfirmed': 'Payment confirmed — thank you!', 'order.paymentFailed': 'Your payment didn’t go through and the order was cancelled. Your bag is still saved — you can try again.',
  'order.tryAgain': 'Back to my bag', 'order.notFound': 'We couldn’t find this order.', 'order.saveLink': 'Bookmark this page to check your order anytime.',
  'order.track': 'Track your order', 'order.trackSub': 'Enter your order number and the mobile number used at checkout.',
  'order.trackBtn': 'Track', 'order.timeline': 'Timeline',
  'status.pending': 'Pending', 'status.confirmed': 'Confirmed', 'status.processing': 'Processing', 'status.shipped': 'Shipped',
  'status.delivered': 'Delivered', 'status.cancelled': 'Cancelled', 'status.returned': 'Returned',
  'pay.pending': 'Pending', 'pay.paid': 'Paid', 'pay.failed': 'Failed', 'pay.unpaid': 'Unpaid', 'pay.refunded': 'Refunded',
  'method.cod': 'Cash on delivery', 'method.paymob': 'Online payment (Paymob)',
  // misc
  'contact.title': 'Say hi!', 'contact.call': 'Call us', 'contact.email': 'Email us', 'contact.hours': 'Working hours',
  'contact.address': 'Location', 'faq.title': 'Questions? We got you.', 'wishlist.title': 'Your wishlist',
  'wishlist.empty': 'Tap the heart on any product to save it here.', 'notFound.title': 'Oops, this page went to get a facial.',
  'notFound.sub': 'Let’s get you back to the glow.', 'footer.quick': 'Quick links', 'footer.care': 'Customer care',
  'footer.policies': 'Policies', 'footer.follow': 'Follow the club', 'maintenance.title': 'Be right back!',
  // admin
  'a.dashboard': 'Dashboard', 'a.orders': 'Orders', 'a.products': 'Products', 'a.categories': 'Categories',
  'a.customers': 'Customers', 'a.shipping': 'Shipping', 'a.coupons': 'Coupons', 'a.promotions': 'Promotions',
  'a.reviews': 'Reviews', 'a.content': 'Homepage', 'a.pages': 'Pages & FAQ', 'a.social': 'Social & contact',
  'a.settings': 'Settings', 'a.integrations': 'Payments', 'a.admins': 'Admin users', 'a.newsletter': 'Newsletter',
  'a.signOut': 'Sign out', 'a.viewStore': 'View store', 'a.login': 'Admin sign in', 'a.email': 'Email', 'a.password': 'Password',
  'a.signIn': 'Sign in', 'a.notAdmin': 'This account does not have admin access.', 'a.badLogin': 'Invalid email or password.',
  'a.revenue': 'Revenue', 'a.totalOrders': 'Orders', 'a.pendingOrders': 'Open orders', 'a.completed': 'Delivered',
  'a.cancelled': 'Cancelled', 'a.totalCustomers': 'Customers', 'a.totalProducts': 'Products', 'a.lowStock': 'Low stock',
  'a.recentOrders': 'Recent orders', 'a.salesChart': 'Sales', 'a.bestSellers': 'Best sellers', 'a.avgOrder': 'Avg. order',
  'a.today': 'Today', 'a.7d': 'Last 7 days', 'a.30d': 'Last 30 days', 'a.year': 'This year', 'a.custom': 'Custom',
  'a.from': 'From', 'a.to': 'To', 'a.search': 'Search…', 'a.add': 'Add', 'a.edit': 'Edit', 'a.delete': 'Delete',
  'a.save': 'Save changes', 'a.saved': 'Saved', 'a.cancel': 'Cancel', 'a.confirmDelete': 'Delete this item? This cannot be undone.',
  'a.active': 'Active', 'a.inactive': 'Hidden', 'a.visible': 'Visible', 'a.status': 'Status', 'a.actions': 'Actions',
  'a.name': 'Name', 'a.price': 'Price', 'a.stock': 'Stock', 'a.order': 'Order', 'a.customer': 'Customer', 'a.phone': 'Phone',
  'a.date': 'Date', 'a.total': 'Total', 'a.payment': 'Payment', 'a.all': 'All', 'a.noResults': 'Nothing here yet.',
  'a.upload': 'Upload image', 'a.uploading': 'Uploading…', 'a.sortOrder': 'Display order', 'a.preview': 'Preview',
  'a.english': 'English', 'a.arabic': 'Arabic', 'a.forbidden': 'Your role does not allow this section.',
};

type Key = keyof typeof en;

const ar: Record<Key, string> = {
  'nav.home': 'الرئيسية', 'nav.shop': 'المتجر', 'nav.bundles': 'الباندلز', 'nav.about': 'عنّا', 'nav.contact': 'تواصلي معانا', 'nav.faq': 'الأسئلة الشائعة',
  'nav.search': 'بحث', 'nav.account': 'تتبعي طلبك', 'nav.cart': 'الشنطة', 'nav.wishlist': 'المفضلة', 'nav.menu': 'القائمة',
  'nav.close': 'إغلاق', 'lang.switch': 'EN',
  'common.shopNow': 'تسوّقي دلوقتي', 'common.viewAll': 'شوفي الكل', 'common.addToCart': 'ضيفي للشنطة', 'common.viewDetails': 'شوفي التفاصيل', 'common.added': 'اتضاف لشنطتك ✿',
  'common.buyNow': 'اشتري دلوقتي', 'common.outOfStock': 'خلصت', 'common.inStock': 'متوفر', 'common.lowStock': 'فاضل {n} بس',
  'common.off': 'خصم {n}٪', 'common.loading': 'بيحمّل…', 'common.error': 'حصلت مشكلة. جربي تاني.',
  'common.retry': 'جربي تاني', 'common.back': 'رجوع', 'common.save': 'حفظ', 'common.cancel': 'إلغاء', 'common.quantity': 'الكمية',
  'common.free': 'مجاني', 'common.days': 'أيام', 'common.chooseOption': 'اختاري', 'common.new': 'جديد',
  'common.sale': 'خصم', 'common.wishlistAdd': 'ضيفي للمفضلة', 'common.wishlistRemove': 'شيليه من المفضلة',
  'common.whatsappUs': 'كلّمينا واتساب', 'common.required': 'مطلوب', 'common.optional': 'اختياري',
  'home.subscribe': 'اشتركي', 'home.emailPlaceholder': 'إيميلك', 'home.subscribed': 'إنتِ في الليستة! 💌',
  'home.followUs': 'تابعينا', 'home.reviewsEmpty': 'كوني أول واحدة تحكي عن تجربتها!',
  'home.countdown': 'باقي', 'home.d': 'ي', 'home.h': 'س', 'home.m': 'د', 'home.s': 'ث',
  'shop.title': 'كل المنتجات', 'shop.subtitle': 'كل الأساسيات، من غير توهان.', 'shop.search': 'دوري على منتج…',
  'shop.categories': 'الأقسام', 'shop.all': 'الكل', 'shop.price': 'السعر', 'shop.min': 'من', 'shop.max': 'إلى',
  'shop.sort': 'ترتيب حسب', 'shop.sort.featured': 'المميز', 'shop.sort.newest': 'الأحدث', 'shop.sort.priceAsc': 'السعر: من الأقل',
  'shop.sort.priceDesc': 'السعر: من الأعلى', 'shop.sort.popular': 'الأكثر شعبية', 'shop.bestSellers': 'الأكثر مبيعًا',
  'shop.onSale': 'عليه خصم', 'shop.inStockOnly': 'المتوفر بس', 'shop.filters': 'فلاتر', 'shop.clear': 'امسحي الكل',
  'shop.results': '{n} منتج', 'shop.empty': 'مفيش منتجات بالفلاتر دي.', 'shop.apply': 'اعرضي النتايج',
  'product.description': 'الوصف', 'product.ingredients': 'المكونات', 'product.benefits': 'الفوايد',
  'product.howToUse': 'طريقة الاستخدام', 'product.skinTypes': 'مناسب لـ', 'product.details': 'تفاصيل',
  'product.reviews': 'التقييمات', 'product.related': 'ممكن يعجبك كمان', 'product.writeReview': 'اكتبي تقييمك',
  'product.yourName': 'اسمك', 'product.yourReview': 'رأيك', 'product.rating': 'التقييم',
  'product.submitReview': 'ابعتي التقييم', 'product.reviewThanks': 'شكرًا! تقييمك هيظهر بعد المراجعة.',
  'product.noReviews': 'لسه مفيش تقييمات.', 'product.size': 'الحجم', 'product.notFound': 'المنتج ده مش متاح دلوقتي.',
  'product.share': 'شاركي', 'product.sku': 'الكود', 'product.save': 'وفّرتي {n}',
  'skin.all': 'كل أنواع البشرة', 'skin.dry': 'جافة', 'skin.oily': 'دهنية', 'skin.combination': 'مختلطة',
  'skin.sensitive': 'حساسة', 'skin.normal': 'عادية', 'skin.acne': 'معرضة للحبوب', 'skin.mature': 'ناضجة',
  'cart.title': 'شنطتك', 'cart.empty': 'شنطتك فاضية شوية', 'cart.emptySub': 'يلا نلاقي منتج اللمعة الجاي.',
  'cart.subtotal': 'المجموع', 'cart.discount': 'الخصم', 'cart.coupon': 'كود الخصم', 'cart.apply': 'تطبيق',
  'cart.remove': 'إزالة', 'cart.shipping': 'الشحن', 'cart.shippingAtCheckout': 'بيتحسب وقت الطلب', 'cart.tax': 'الضريبة',
  'cart.total': 'الإجمالي', 'cart.checkout': 'إتمام الطلب', 'cart.continue': 'كمّلي تسوّق', 'cart.viewCart': 'شوفي الشنطة',
  'cart.freeShippingLeft': 'فاضلك {amount} وتاخدي شحن مجاني!', 'cart.freeShippingUnlocked': 'يااي! الشحن بقى مجاني 🎉',
  'cart.couponApplied': 'تم تطبيق كود {code}', 'cart.couponRemove': 'شيلي الكود', 'cart.youSave': 'وفّرتي',
  'cart.stockIssue': 'في منتجات اتغيرت — راجعي شنطتك.',
  'checkout.title': 'إتمام الطلب', 'checkout.contact': 'بياناتك', 'checkout.delivery': 'عنوان التوصيل',
  'checkout.payment': 'طريقة الدفع', 'checkout.summary': 'ملخص الطلب', 'checkout.fullName': 'الاسم بالكامل',
  'checkout.phone': 'رقم الموبايل', 'checkout.phoneNote': 'اكتبي رقم عليه واتساب، هنتواصل معاكي عليه بخصوص طلبك.', 'checkout.email': 'الإيميل', 'checkout.governorate': 'المحافظة',
  'checkout.city': 'المدينة / المنطقة', 'checkout.selectGovernorate': 'اختاري المحافظة', 'checkout.selectArea': 'اختاري المنطقة',
  'checkout.address': 'العنوان بالتفصيل', 'checkout.addressHint': 'الشارع، رقم العمارة، الدور، الشقة، علامة مميزة',
  'checkout.notes': 'ملاحظات إضافية', 'checkout.cod': 'الدفع عند الاستلام', 'checkout.paymob': 'الدفع أونلاين',
  'checkout.place': 'أكّدي الطلب', 'checkout.payNow': 'كمّلي للدفع الآمن', 'checkout.placing': 'بنسجّل طلبك…',
  'checkout.secure': 'بياناتك محمية وبنستخدمها بس عشان نوصّلك طلبك.',
  'product.bundleInside': 'جوّه الباندل', 'product.bundleWorth': 'تمنهم لوحدهم {amount}', 'product.bundleSave': 'هتوفّري {amount}',
  'checkout.agree': 'بتأكيد الطلب أنتِ موافقة على', 'checkout.and': 'و', 'policy.terms': 'الشروط والأحكام', 'policy.privacy': 'سياسة الخصوصية', 'policy.returns': 'سياسة الاسترجاع', 'checkout.eta': 'التوصيل المتوقع: {eta}',
  'checkout.noMethods': 'الطلب مش متاح مؤقتًا. كلّمينا واتساب.', 'checkout.closed': 'المتجر مش بيستقبل طلبات دلوقتي.',
  'err.INVALID_PHONE': 'اكتبي رقم موبايل مصري صحيح (مثال 01xxxxxxxxx).',
  'err.INVALID_NAME': 'اكتبي اسمك بالكامل.', 'err.INVALID_ADDRESS': 'اكتبي عنوانك بالتفصيل.',
  'err.INVALID_EMAIL': 'اكتبي إيميل صحيح.', 'err.INVALID_GOVERNORATE': 'اختاري المحافظة.',
  'err.INVALID_AREA': 'اختاري المنطقة.', 'err.INVALID_CITY': 'اكتبي المدينة / المنطقة.',
  'err.CART_INVALID': 'في منتجات في شنطتك مش متاحة أو الكمية خلصت. راجعي الشنطة.',
  'err.COUPON_INVALID': 'الكود ده مينفعش يتطبق.', 'err.COUPON_NOT_FOUND': 'الكود ده مش موجود.',
  'err.COUPON_EXPIRED': 'الكود ده انتهى.', 'err.COUPON_NOT_STARTED': 'الكود ده لسه مبدأش.',
  'err.COUPON_USAGE_LIMIT': 'الكود ده وصل للحد الأقصى للاستخدام.', 'err.COUPON_MIN_ORDER': 'طلبك أقل من الحد الأدنى للكود.',
  'err.COUPON_CUSTOMER_LIMIT': 'إنتِ استخدمتي الكود ده قبل كده.', 'err.PAYMENT_METHOD_DISABLED': 'طريقة الدفع دي مش متاحة دلوقتي.',
  'err.STORE_CLOSED': 'المتجر مش بيستقبل طلبات دلوقتي.', 'err.RATE_LIMITED': 'محاولات كتير. استني كام دقيقة.',
  'err.PAYMENT_INIT_FAILED': 'مقدرناش نبدأ الدفع الأونلاين. طلبك اتسجّل — جربي تاني أو اختاري الدفع عند الاستلام.',
  'err.EMPTY_CART': 'شنطتك فاضية.', 'err.INSUFFICIENT_STOCK': 'متاح {n} بس.', 'err.PRODUCT_UNAVAILABLE': 'مش متاح دلوقتي.',
  'err.VARIANT_REQUIRED': 'اختاري الحجم.',
  'order.thanks': 'شكرًا يا {name}!', 'order.placed': 'طلبك اتسجّل 💋', 'order.number': 'رقم الطلب',
  'order.status': 'حالة الطلب', 'order.paymentMethod': 'طريقة الدفع', 'order.paymentStatus': 'حالة الدفع',
  'order.deliverTo': 'التوصيل إلى', 'order.items': 'المنتجات', 'order.whatsapp': 'عندك سؤال؟ كلّمينا واتساب',
  'order.paymentPending': 'مستنيين تأكيد الدفع من Paymob. الصفحة هتتحدث لوحدها.',
  'order.paymentConfirmed': 'تم تأكيد الدفع — شكرًا!', 'order.paymentFailed': 'الدفع ماتمّش والطلب اتلغى. شنطتك لسه محفوظة — تقدري تجربي تاني.',
  'order.tryAgain': 'ارجعي للشنطة', 'order.notFound': 'مش لاقيين الطلب ده.', 'order.saveLink': 'احفظي الصفحة دي عشان تتابعي طلبك في أي وقت.',
  'order.track': 'تتبعي طلبك', 'order.trackSub': 'اكتبي رقم الطلب ورقم الموبايل اللي طلبتي بيه.',
  'order.trackBtn': 'تتبعي', 'order.timeline': 'مراحل الطلب',
  'status.pending': 'قيد المراجعة', 'status.confirmed': 'تم التأكيد', 'status.processing': 'بيتجهّز', 'status.shipped': 'اتشحن',
  'status.delivered': 'اتسلّم', 'status.cancelled': 'اتلغى', 'status.returned': 'مرتجع',
  'pay.pending': 'في الانتظار', 'pay.paid': 'مدفوع', 'pay.failed': 'فشل', 'pay.unpaid': 'غير مدفوع', 'pay.refunded': 'مسترد',
  'method.cod': 'الدفع عند الاستلام', 'method.paymob': 'دفع أونلاين (Paymob)',
  'contact.title': 'قولي هاي!', 'contact.call': 'كلّمينا', 'contact.email': 'ابعتي إيميل', 'contact.hours': 'مواعيد العمل',
  'contact.address': 'المكان', 'faq.title': 'عندك أسئلة؟ إحنا معاكي.', 'wishlist.title': 'المفضلة',
  'wishlist.empty': 'دوسي على القلب في أي منتج عشان تحفظيه هنا.', 'notFound.title': 'أوبس، الصفحة دي راحت تعمل فيشل.',
  'notFound.sub': 'يلا نرجعك للّمعة.', 'footer.quick': 'روابط سريعة', 'footer.care': 'خدمة العملاء',
  'footer.policies': 'السياسات', 'footer.follow': 'تابعي الكلوب', 'maintenance.title': 'راجعين حالًا!',
  'a.dashboard': 'لوحة التحكم', 'a.orders': 'الطلبات', 'a.products': 'المنتجات', 'a.categories': 'الأقسام',
  'a.customers': 'العملاء', 'a.shipping': 'الشحن', 'a.coupons': 'الكوبونات', 'a.promotions': 'العروض',
  'a.reviews': 'التقييمات', 'a.content': 'الصفحة الرئيسية', 'a.pages': 'الصفحات والأسئلة', 'a.social': 'التواصل والسوشيال',
  'a.settings': 'الإعدادات', 'a.integrations': 'الدفع', 'a.admins': 'المشرفين', 'a.newsletter': 'النشرة البريدية',
  'a.signOut': 'تسجيل الخروج', 'a.viewStore': 'عرض المتجر', 'a.login': 'دخول المشرفين', 'a.email': 'الإيميل', 'a.password': 'كلمة السر',
  'a.signIn': 'دخول', 'a.notAdmin': 'الحساب ده مالوش صلاحية دخول.', 'a.badLogin': 'الإيميل أو كلمة السر غلط.',
  'a.revenue': 'الإيرادات', 'a.totalOrders': 'الطلبات', 'a.pendingOrders': 'طلبات مفتوحة', 'a.completed': 'تم التسليم',
  'a.cancelled': 'ملغي', 'a.totalCustomers': 'العملاء', 'a.totalProducts': 'المنتجات', 'a.lowStock': 'مخزون قليل',
  'a.recentOrders': 'أحدث الطلبات', 'a.salesChart': 'المبيعات', 'a.bestSellers': 'الأكثر مبيعًا', 'a.avgOrder': 'متوسط الطلب',
  'a.today': 'النهارده', 'a.7d': 'آخر ٧ أيام', 'a.30d': 'آخر ٣٠ يوم', 'a.year': 'السنة دي', 'a.custom': 'مخصص',
  'a.from': 'من', 'a.to': 'إلى', 'a.search': 'بحث…', 'a.add': 'إضافة', 'a.edit': 'تعديل', 'a.delete': 'حذف',
  'a.save': 'حفظ التغييرات', 'a.saved': 'اتحفظ', 'a.cancel': 'إلغاء', 'a.confirmDelete': 'تحذفي العنصر ده؟ مينفعش ترجعيه.',
  'a.active': 'ظاهر', 'a.inactive': 'مخفي', 'a.visible': 'ظاهر', 'a.status': 'الحالة', 'a.actions': 'إجراءات',
  'a.name': 'الاسم', 'a.price': 'السعر', 'a.stock': 'المخزون', 'a.order': 'الطلب', 'a.customer': 'العميل', 'a.phone': 'الموبايل',
  'a.date': 'التاريخ', 'a.total': 'الإجمالي', 'a.payment': 'الدفع', 'a.all': 'الكل', 'a.noResults': 'لسه مفيش حاجة هنا.',
  'a.upload': 'رفع صورة', 'a.uploading': 'بيرفع…', 'a.sortOrder': 'ترتيب العرض', 'a.preview': 'معاينة',
  'a.english': 'إنجليزي', 'a.arabic': 'عربي', 'a.forbidden': 'صلاحيتك متسمحش بالقسم ده.',
};

const dict = { en, ar };

interface I18n {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  setLang: (l: Lang) => void;
  setDefaultLang: (l: Lang) => void;
  t: (k: Key | string, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<I18n>(null as unknown as I18n);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  // Back/forward can land on a URL of the other language: keep the current one.
  // Capture phase, so the URL is corrected before the router reads it.
  useEffect(() => {
    const on = () => syncUrl(lang);
    window.addEventListener('popstate', on, true);
    return () => window.removeEventListener('popstate', on, true);
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    savePick(l);
    syncUrl(l);
    setLangState(l);
  }, []);
  // Store default (Admin → Settings). English URLs stay English for search engines, so an Arabic
  // default only applies to the bare home page and the admin.
  const setDefaultLang = useCallback((l: Lang) => {
    const p = window.location.pathname;
    if (readPick() || l !== 'ar' || !(p === '/' || isAdminPath(p))) return;
    syncUrl(l);
    setLangState(l);
  }, []);
  const t = useCallback((k: string, vars?: Record<string, string | number>) => {
    let s = (dict[lang] as Record<string, string>)[k] ?? (en as Record<string, string>)[k] ?? k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replaceAll(`{${a}}`, String(b));
    return s;
  }, [lang]);
  const value = useMemo(() => ({ lang, dir: lang === 'ar' ? 'rtl' as const : 'ltr' as const, setLang, setDefaultLang, t }), [lang, setLang, setDefaultLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
