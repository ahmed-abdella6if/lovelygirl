-- Full store policies (EN + AR): Privacy, Terms, Shipping, Returns & Refunds.
-- "Shipping & Returns" is split into two pages; footer links and the FAQ answer are updated to match.
-- Written from how the store actually works (guest checkout, COD + Paymob, server-side shipping fees by governorate).
-- Business commitments (return window, refund timing, report deadlines) are editable in Admin → Pages.

insert into public.content_pages (slug, title_en, title_ar, body_en, body_ar, meta_description_en, meta_description_ar)
values
-- ───────────────────────────────── PRIVACY ─────────────────────────────────
('privacy', 'Privacy Policy', 'سياسة الخصوصية',
$md$*Last updated: 2 December 2026*

This policy explains what information Lovely Girl collects when you visit our website or place an order, why we need it, and how we keep it safe. By using the site you agree to this policy.

## What we collect

**When you place an order:**
- Your name, mobile number and delivery address (governorate, area/city, street and building details)
- Your email address, if you choose to give it
- Any notes you add to the order
- What you ordered, the amounts, the coupon used and the payment method

**When you pay online:** card and wallet payments are processed by **Paymob**, a licensed payment provider. Your card number, CVV and wallet PIN go directly to Paymob — we never see or store them. We only receive the payment result (successful or failed), the transaction reference and the amount.

**When you subscribe to our newsletter:** your email address and preferred language.

**When you write a review:** your name and the review you submit.

**Technical information:** to protect the store from abuse we briefly process your IP address in a one-way scrambled (hashed) form to limit repeated requests. We do not use it to identify you.

## How we use your information

- To process, deliver and follow up on your order (including calling or messaging you on WhatsApp about delivery)
- To let you track your order and to send you order updates
- To handle returns, refunds and customer service requests
- To prevent fraud and protect the store
- To send you offers **only if you subscribed** to our newsletter — you can unsubscribe at any time
- To meet our legal and accounting obligations

We do **not** sell or rent your personal information to anyone.

## Who we share it with

Only with the parties needed to run the store:
- **Shipping/courier companies** — your name, phone number and address, so they can deliver your order
- **Paymob** — to process online payments
- **Our hosting and database providers** (e.g. Vercel and Supabase), which store the website and order data securely on our behalf
- **Authorities**, only when the law requires it

## Cookies and local storage

We don't use advertising cookies. Your browser stores a few small items so the site works properly: your shopping cart, your wishlist, your language choice, and a reference to an order you are paying for online. You can clear them anytime from your browser settings — this will empty your cart.

## How long we keep it

We keep order records for as long as needed for delivery, customer service, returns, and our accounting and legal obligations. Newsletter data is kept until you unsubscribe.

## Your rights

You can ask us to:
- Tell you what personal information we hold about you
- Correct information that is wrong
- Delete your information, unless we must keep it by law (for example, invoices)
- Stop sending you marketing messages

To make a request, message us on [WhatsApp](https://wa.me/201228399840) or through our [Contact page](/contact). We'll reply as soon as we can.

## Security

Our site is served over HTTPS, access to order data is restricted to authorised team members, and online payments are handled entirely by Paymob. No system is 100% secure, but we take reasonable steps to protect your information.

## Children

Our store is meant for adults. If you are under 18, please order with a parent or guardian's permission.

## Changes to this policy

We may update this policy from time to time. The date at the top shows the latest version.

## Contact us

Questions about your privacy? Message us on [WhatsApp](https://wa.me/201228399840) or call **01228399840**.$md$,
$md$*آخر تحديث: ٢ ديسمبر ٢٠٢٦*

توضح هذه السياسة ما هي المعلومات التي يجمعها متجر لافلي جيرل عند زيارتك للموقع أو عند تقديم طلب، ولماذا نحتاجها، وكيف نحافظ عليها. باستخدامك للموقع فأنتِ توافقين على هذه السياسة.

## المعلومات التي نجمعها

**عند تقديم طلب:**
- اسمك ورقم موبايلك وعنوان التوصيل (المحافظة، المنطقة/المدينة، الشارع وتفاصيل العقار)
- بريدك الإلكتروني إذا اخترتِ كتابته
- أي ملاحظات تضيفينها على الطلب
- المنتجات المطلوبة والمبالغ والكوبون المستخدم وطريقة الدفع

**عند الدفع أونلاين:** تتم معالجة مدفوعات الكروت والمحافظ الإلكترونية عن طريق **Paymob**، وهي شركة دفع مرخّصة. بيانات الكارت ورمز CVV ورقم المحفظة السري تذهب مباشرة إلى Paymob — ولا نراها أو نحتفظ بها أبدًا. نحن نستلم فقط نتيجة الدفع (ناجح أو غير ناجح) ورقم العملية والمبلغ.

**عند الاشتراك في النشرة البريدية:** بريدك الإلكتروني واللغة المفضلة.

**عند كتابة تقييم:** اسمك والتقييم الذي تكتبينه.

**معلومات تقنية:** لحماية المتجر من إساءة الاستخدام، نعالج عنوان IP الخاص بك لفترة قصيرة بشكل مشفّر لا يمكن استرجاعه، وذلك للحد من الطلبات المتكررة. لا نستخدمه للتعرف عليكِ.

## كيف نستخدم معلوماتك

- لتجهيز طلبك وتوصيله ومتابعته (بما في ذلك الاتصال بكِ أو مراسلتك على واتساب بخصوص التوصيل)
- لتمكينك من تتبع طلبك وإرسال تحديثات الطلب
- للتعامل مع الاسترجاع واسترداد المبالغ وطلبات خدمة العملاء
- لمنع الاحتيال وحماية المتجر
- لإرسال العروض **فقط إذا اشتركتِ** في النشرة البريدية — ويمكنك إلغاء الاشتراك في أي وقت
- للوفاء بالتزاماتنا القانونية والمحاسبية

نحن **لا** نبيع ولا نؤجر بياناتك الشخصية لأي جهة.

## مع من نشارك بياناتك

فقط مع الجهات اللازمة لتشغيل المتجر:
- **شركات الشحن** — اسمك ورقم موبايلك وعنوانك، لتوصيل طلبك
- **Paymob** — لمعالجة المدفوعات الإلكترونية
- **مزودي الاستضافة وقواعد البيانات** (مثل Vercel وSupabase)، والتي تحفظ الموقع وبيانات الطلبات بشكل آمن نيابةً عنا
- **الجهات الرسمية**، فقط عندما يتطلب القانون ذلك

## ملفات تعريف الارتباط والتخزين المحلي

لا نستخدم ملفات تعريف ارتباط إعلانية. يحفظ متصفحك بعض العناصر الصغيرة ليعمل الموقع بشكل صحيح: سلة التسوق، قائمة المفضلة، اللغة التي اخترتِها، ومرجع الطلب الذي تدفعين له أونلاين. يمكنك مسحها في أي وقت من إعدادات المتصفح — وسيؤدي ذلك إلى تفريغ السلة.

## مدة الاحتفاظ بالبيانات

نحتفظ بسجلات الطلبات للمدة اللازمة للتوصيل وخدمة العملاء والاسترجاع والتزاماتنا المحاسبية والقانونية. ونحتفظ ببيانات النشرة البريدية حتى تلغي اشتراكك.

## حقوقك

يمكنك أن تطلبي منا:
- معرفة البيانات الشخصية المحفوظة لدينا عنكِ
- تصحيح أي بيانات غير صحيحة
- حذف بياناتك، إلا ما يُلزمنا القانون بالاحتفاظ به (مثل الفواتير)
- إيقاف إرسال الرسائل التسويقية

لتقديم طلب، راسلينا على [واتساب](https://wa.me/201228399840) أو من خلال [صفحة التواصل](/contact)، وسنرد عليكِ في أقرب وقت.

## الأمان

يعمل موقعنا عبر اتصال مشفّر (HTTPS)، والوصول إلى بيانات الطلبات مقصور على أعضاء الفريق المصرّح لهم، والمدفوعات الإلكترونية تتم بالكامل عن طريق Paymob. لا يوجد نظام آمن بنسبة ١٠٠٪، لكننا نتخذ الإجراءات المعقولة لحماية بياناتك.

## الأطفال

متجرنا موجّه للبالغين. إذا كان عمرك أقل من ١٨ سنة، يُرجى الطلب بموافقة أحد الوالدين أو ولي الأمر.

## التعديلات على هذه السياسة

قد نقوم بتحديث هذه السياسة من وقت لآخر، ويوضح التاريخ في أعلى الصفحة آخر إصدار.

## تواصلي معنا

عندك سؤال عن خصوصيتك؟ راسلينا على [واتساب](https://wa.me/201228399840) أو اتصلي على **01228399840**.$md$,
'How Lovely Girl collects, uses and protects your personal information.',
'كيف يجمع متجر لافلي جيرل بياناتك الشخصية ويستخدمها ويحميها.'),

-- ───────────────────────────────── TERMS ─────────────────────────────────
('terms', 'Terms & Conditions', 'الشروط والأحكام',
$md$*Last updated: 2 December 2026*

Welcome to Lovely Girl. These terms apply to everyone who uses our website or buys from us. By placing an order you agree to them, together with our [Privacy Policy](/pages/privacy), [Shipping Policy](/pages/shipping) and [Returns & Refunds Policy](/pages/returns).

## About us

Lovely Girl is an Egyptian skincare brand based in Cairo, Egypt. You can reach us on [WhatsApp](https://wa.me/201228399840), by phone on **01228399840**, or through our [Contact page](/contact).

## Orders

- You can order as a guest — no account needed. Please make sure your name, phone number and address are correct, as we use them to deliver your order.
- After you place an order you'll see an order number. Keep it to [track your order](/track).
- An order is confirmed once we accept it. We may contact you to confirm the details before shipping.
- We may cancel an order (and refund anything you paid) if a product is out of stock, the price or product information was clearly wrong, we can't reach you to confirm delivery, or we suspect fraud.
- Quantities per order may be limited.

## Prices and payment

- All prices are in Egyptian pounds (EGP) and include any applicable taxes unless stated otherwise.
- Shipping fees are calculated at checkout based on your governorate and area, and shown before you confirm.
- Prices and offers can change at any time, but the price you see when you confirm your order is the price you pay.
- We accept **cash on delivery** and, when available, **online payment through Paymob** (cards, mobile wallets and other methods shown at checkout).
- For online payments, your order is only confirmed as paid once Paymob confirms the payment to us. If a payment fails, you can try again or choose cash on delivery.
- For cash on delivery, please have the exact amount ready when the courier arrives.

## Coupons and offers

- Coupons and promotions have their own conditions (such as a minimum order, an expiry date, or a usage limit) shown when you apply them.
- Only one coupon can be used per order, and coupons have no cash value.
- We may cancel coupons that are misused.

## Cancelling an order

You can cancel your order free of charge **before it is shipped** by messaging us on [WhatsApp](https://wa.me/201228399840) with your order number. Once an order has been shipped, our [Returns & Refunds Policy](/pages/returns) applies.

If you refuse a cash-on-delivery order at the door without a valid reason (for example, the parcel is not damaged and the items are correct), we may ask you to pay the shipping fee in advance on future orders.

## Using our products safely

- Our products are cosmetics for **external use only**. They are not medicines and are not meant to diagnose, treat or cure any condition.
- Please read the ingredients on each product page before buying. If you have sensitive skin or allergies, do a patch test on a small area first.
- Avoid contact with eyes, stop using a product if irritation occurs, and keep products out of reach of children.
- Skin is different for everyone, so results can vary from person to person.
- Product photos are for illustration; packaging may differ slightly between batches.

## Reviews

Reviews must be honest and about your own experience. We may refuse or remove reviews that are offensive, misleading, spam, or not about the product.

## Intellectual property

The Lovely Girl name, logo, product designs, photos and website content belong to Lovely Girl and may not be copied or used without our written permission.

## Our responsibility

We do our best to keep the website accurate and available, but we can't guarantee it will always be error-free or uninterrupted. To the extent allowed by law, we are not responsible for indirect losses arising from the use of our website or products. Nothing in these terms limits your rights under Egyptian consumer protection law.

## Governing law

These terms are governed by the laws of the Arab Republic of Egypt, including Consumer Protection Law No. 181 of 2018, and the Egyptian courts have jurisdiction over any dispute.

## Changes

We may update these terms from time to time. The version in force when you place your order applies to that order.$md$,
$md$*آخر تحديث: ٢ ديسمبر ٢٠٢٦*

أهلاً بكِ في لافلي جيرل. تنطبق هذه الشروط على كل من يستخدم موقعنا أو يشتري منا. بتقديمك لطلب فأنتِ توافقين عليها، بالإضافة إلى [سياسة الخصوصية](/pages/privacy) و[سياسة الشحن](/pages/shipping) و[سياسة الاسترجاع والاسترداد](/pages/returns).

## من نحن

لافلي جيرل علامة تجارية مصرية للعناية بالبشرة مقرها القاهرة، مصر. يمكنك التواصل معنا على [واتساب](https://wa.me/201228399840)، أو بالاتصال على **01228399840**، أو من خلال [صفحة التواصل](/contact).

## الطلبات

- يمكنك الطلب كضيفة — بدون الحاجة لإنشاء حساب. يُرجى التأكد من صحة الاسم ورقم الموبايل والعنوان، لأننا نستخدمها لتوصيل طلبك.
- بعد تقديم الطلب سيظهر لكِ رقم الطلب، احتفظي به لـ[تتبع طلبك](/track).
- يُعتبر الطلب مؤكدًا بعد قبوله من جانبنا، وقد نتواصل معكِ لتأكيد التفاصيل قبل الشحن.
- يحق لنا إلغاء الطلب (ورد أي مبلغ مدفوع) إذا نفد المنتج، أو إذا كان السعر أو بيانات المنتج خاطئة بشكل واضح، أو إذا تعذّر التواصل معكِ لتأكيد التوصيل، أو في حالة الاشتباه في احتيال.
- قد تكون هناك حدود للكميات في الطلب الواحد.

## الأسعار والدفع

- جميع الأسعار بالجنيه المصري وتشمل أي ضرائب مستحقة ما لم يُذكر غير ذلك.
- تُحسب مصاريف الشحن عند إتمام الطلب حسب المحافظة والمنطقة، وتظهر لكِ قبل التأكيد.
- قد تتغير الأسعار والعروض في أي وقت، لكن السعر الذي يظهر لكِ عند تأكيد الطلب هو السعر الذي تدفعينه.
- نقبل **الدفع عند الاستلام**، وعند توفره **الدفع الإلكتروني عن طريق Paymob** (الكروت والمحافظ الإلكترونية وغيرها من الطرق الظاهرة عند الدفع).
- في الدفع الإلكتروني، لا يُعتبر الطلب مدفوعًا إلا بعد تأكيد Paymob لنا بنجاح العملية. إذا لم تنجح عملية الدفع يمكنك المحاولة مرة أخرى أو اختيار الدفع عند الاستلام.
- في الدفع عند الاستلام، يُرجى تجهيز المبلغ عند وصول المندوب.

## الكوبونات والعروض

- لكل كوبون أو عرض شروطه الخاصة (مثل حد أدنى للطلب أو تاريخ انتهاء أو عدد مرات استخدام) وتظهر عند تطبيقه.
- يمكن استخدام كوبون واحد فقط لكل طلب، ولا يمكن استبدال الكوبونات بمبلغ نقدي.
- يحق لنا إلغاء الكوبونات في حالة إساءة استخدامها.

## إلغاء الطلب

يمكنك إلغاء طلبك مجانًا **قبل شحنه** بمراسلتنا على [واتساب](https://wa.me/201228399840) مع ذكر رقم الطلب. بعد شحن الطلب تنطبق [سياسة الاسترجاع والاسترداد](/pages/returns).

إذا رفضتِ استلام طلب الدفع عند الاستلام دون سبب مقبول (مثلًا إذا كان الطرد سليمًا والمنتجات صحيحة)، قد نطلب منكِ دفع مصاريف الشحن مقدمًا في الطلبات القادمة.

## الاستخدام الآمن لمنتجاتنا

- منتجاتنا مستحضرات تجميل **للاستخدام الخارجي فقط**، وليست أدوية ولا تهدف إلى تشخيص أو علاج أي حالة.
- يُرجى قراءة المكونات في صفحة كل منتج قبل الشراء. إذا كانت بشرتك حساسة أو لديكِ حساسية، جرّبي المنتج أولًا على جزء صغير من البشرة.
- تجنبي ملامسة العين، وأوقفي الاستخدام في حالة حدوث تهيج، واحفظي المنتجات بعيدًا عن متناول الأطفال.
- تختلف البشرة من شخص لآخر، لذلك قد تختلف النتائج.
- صور المنتجات للتوضيح، وقد تختلف العبوة قليلًا من دفعة إنتاج لأخرى.

## التقييمات

يجب أن تكون التقييمات صادقة وعن تجربتك الشخصية. يحق لنا رفض أو حذف التقييمات المسيئة أو المضللة أو الإعلانية أو التي لا تخص المنتج.

## الملكية الفكرية

اسم لافلي جيرل وشعارها وتصميمات المنتجات والصور ومحتوى الموقع ملك لـلافلي جيرل، ولا يجوز نسخها أو استخدامها دون إذن كتابي منا.

## مسؤوليتنا

نبذل قصارى جهدنا ليكون الموقع دقيقًا ومتاحًا، لكن لا يمكننا ضمان خلوه التام من الأخطاء أو عدم انقطاعه. في حدود ما يسمح به القانون، لا نتحمل مسؤولية الخسائر غير المباشرة الناتجة عن استخدام الموقع أو المنتجات. ولا يوجد في هذه الشروط ما يقيّد حقوقك وفقًا لقانون حماية المستهلك المصري.

## القانون الحاكم

تخضع هذه الشروط لقوانين جمهورية مصر العربية، بما في ذلك قانون حماية المستهلك رقم ١٨١ لسنة ٢٠١٨، وتختص المحاكم المصرية بنظر أي نزاع.

## التعديلات

قد نقوم بتحديث هذه الشروط من وقت لآخر، وتنطبق على كل طلب الشروط السارية وقت تقديمه.$md$,
'The terms for ordering from Lovely Girl: orders, prices, payment, cancellations and product use.',
'شروط الطلب من لافلي جيرل: الطلبات والأسعار والدفع والإلغاء واستخدام المنتجات.'),

-- ───────────────────────────────── SHIPPING ─────────────────────────────────
('shipping', 'Shipping Policy', 'سياسة الشحن',
$md$*Last updated: 2 December 2026*

## Where we deliver

We deliver to **all 27 governorates in Egypt**.

## Shipping fees

- The shipping fee depends on your governorate (and area, where available). It is calculated automatically and shown at checkout **before** you confirm your order.
- When we run a free-shipping offer, the minimum order amount is shown in the bar at the top of the website, and the shipping fee is removed automatically at checkout once your order reaches it (after any discount).

## Delivery times

- Your estimated delivery time is shown at checkout for your governorate. As a guide, orders usually arrive within **1–2 business days in Cairo & Giza** and **2–7 business days in other governorates**.
- Orders are prepared on business days (Saturday to Thursday). Orders placed on Fridays or public holidays are prepared the next business day.
- During sales, holidays or bad weather, deliveries may take a little longer. We'll let you know if there's a significant delay.

## Tracking your order

After placing your order you'll get an order number. Use it with your phone number on our [Track your order](/track) page to see its status at any time.

## Receiving your order

- The courier will call you before delivery, so please keep your phone available.
- If the courier can't reach you, they will try again. If delivery fails repeatedly, the order may be returned to us and cancelled.
- For cash-on-delivery orders, please have the exact amount ready.
- **Please check your parcel when it arrives.** If the package is damaged or opened, you can refuse it, or accept it and message us on [WhatsApp](https://wa.me/201228399840) within 48 hours with photos.

## Wrong address

Please double-check your address at checkout. If you notice a mistake, message us on [WhatsApp](https://wa.me/201228399840) as soon as possible — we can update it before the order ships. If an order has to be re-sent because of an incorrect address, an extra shipping fee may apply.

## Questions

Message us on [WhatsApp](https://wa.me/201228399840) or call **01228399840**, Saturday to Thursday, 11am–9pm.$md$,
$md$*آخر تحديث: ٢ ديسمبر ٢٠٢٦*

## أماكن التوصيل

نوصّل إلى **جميع محافظات مصر الـ٢٧**.

## مصاريف الشحن

- تعتمد مصاريف الشحن على محافظتك (والمنطقة إن وُجدت)، وتُحسب تلقائيًا وتظهر لكِ عند إتمام الطلب **قبل** تأكيده.
- عند وجود عرض للشحن المجاني، يظهر الحد الأدنى للطلب في الشريط أعلى الموقع، ويتم حذف مصاريف الشحن تلقائيًا عند الدفع بمجرد وصول طلبك لهذا الحد (بعد أي خصم).

## مدة التوصيل

- تظهر مدة التوصيل المتوقعة لمحافظتك عند إتمام الطلب. وبشكل عام، تصل الطلبات خلال **١–٢ يوم عمل في القاهرة والجيزة** و**٢–٧ أيام عمل في باقي المحافظات**.
- يتم تجهيز الطلبات في أيام العمل (من السبت إلى الخميس). الطلبات التي تُقدَّم يوم الجمعة أو في الإجازات الرسمية يتم تجهيزها في يوم العمل التالي.
- في فترات العروض والأعياد أو سوء الأحوال الجوية قد يتأخر التوصيل قليلًا، وسنبلغك في حالة وجود تأخير كبير.

## تتبع طلبك

بعد تقديم طلبك ستحصلين على رقم الطلب. استخدميه مع رقم موبايلك في صفحة [تتبعي طلبك](/track) لمعرفة حالته في أي وقت.

## استلام طلبك

- سيتصل بكِ المندوب قبل التوصيل، لذلك يُرجى إبقاء موبايلك متاحًا.
- إذا لم يتمكن المندوب من الوصول إليكِ سيحاول مرة أخرى. وإذا فشل التوصيل أكثر من مرة قد يعود الطلب إلينا ويتم إلغاؤه.
- في طلبات الدفع عند الاستلام، يُرجى تجهيز المبلغ.
- **يُرجى فحص الطرد عند وصوله.** إذا كان الطرد تالفًا أو مفتوحًا يمكنك رفض استلامه، أو استلامه ومراسلتنا على [واتساب](https://wa.me/201228399840) خلال ٤٨ ساعة مع إرسال صور.

## العنوان الخاطئ

يُرجى مراجعة عنوانك جيدًا عند إتمام الطلب. إذا لاحظتِ خطأ، راسلينا على [واتساب](https://wa.me/201228399840) في أسرع وقت — يمكننا تعديله قبل شحن الطلب. وإذا احتجنا إلى إعادة إرسال الطلب بسبب عنوان غير صحيح، قد تُضاف مصاريف شحن إضافية.

## أسئلة؟

راسلينا على [واتساب](https://wa.me/201228399840) أو اتصلي على **01228399840**، من السبت إلى الخميس، من ١١ صباحًا حتى ٩ مساءً.$md$,
'Where we deliver, shipping fees, delivery times and how to track your Lovely Girl order.',
'أماكن التوصيل ومصاريف الشحن ومدة التوصيل وطريقة تتبع طلبك من لافلي جيرل.'),

-- ───────────────────────────────── RETURNS & REFUNDS ─────────────────────────────────
('returns', 'Returns & Refunds', 'الاسترجاع والاسترداد',
$md$*Last updated: 2 December 2026*

We want you to love your Lovely Girl products. If something isn't right, here's how we'll sort it out.

## What you can return

- **Unopened products:** you can return any product within **14 days of delivery**, as long as it is unused, unopened, with its seal intact and in its original packaging.
- **Opened or used products:** for hygiene and safety reasons, skincare that has been opened or used can't be returned — unless it arrived damaged, faulty or not what you ordered.

## Damaged, faulty or wrong items

If your order arrives damaged, leaking, faulty, or with the wrong item:
1. Message us on [WhatsApp](https://wa.me/201228399840) **within 48 hours of delivery** with your order number and clear photos of the product and packaging.
2. We'll arrange a free replacement or a full refund — your choice. In this case **we cover all shipping costs**.

## How to start a return

1. Message us on [WhatsApp](https://wa.me/201228399840) with your order number and the item you want to return.
2. We'll confirm whether it's eligible and arrange the pickup or tell you how to send it back.
3. Once we receive and check the item, we'll confirm your refund.

For returns that aren't due to our mistake (for example, you changed your mind about an unopened product), the return shipping fee is paid by you and the original shipping fee is not refunded.

## Refunds

- **Paid online (Paymob):** we refund the amount to the same card or wallet you used. Once we issue the refund it usually appears within **7–14 business days**, depending on your bank or wallet provider.
- **Paid cash on delivery:** we refund you by mobile wallet, InstaPay or bank transfer — whichever you prefer.
- We issue refunds within **7 days** after we receive and approve the returned item (or approve your claim for a damaged or wrong item).
- If you cancel an order before it ships, you get a full refund of anything you paid.

## Exchanges

Want a different product instead? Just tell us when you start your return, and we'll exchange it once we receive the original item, subject to the same conditions above.

## Questions

We're here to help — message us on [WhatsApp](https://wa.me/201228399840) or call **01228399840**, Saturday to Thursday, 11am–9pm.$md$,
$md$*آخر تحديث: ٢ ديسمبر ٢٠٢٦*

عايزينك تحبي منتجات لافلي جيرل. ولو فيه حاجة مش مظبوطة، دي طريقة حلّها.

## ما يمكن استرجاعه

- **المنتجات غير المفتوحة:** يمكنك استرجاع أي منتج خلال **١٤ يومًا من الاستلام**، بشرط أن يكون غير مستخدم وغير مفتوح، والختم سليم، وفي عبوته الأصلية.
- **المنتجات المفتوحة أو المستخدمة:** لأسباب صحية ولسلامتك، لا يمكن استرجاع منتجات العناية بالبشرة بعد فتحها أو استخدامها — إلا إذا وصلت تالفة أو بها عيب أو مختلفة عن طلبك.

## المنتجات التالفة أو المعيبة أو الخاطئة

إذا وصل طلبك تالفًا أو به تسريب أو عيب، أو وصلك منتج غير الذي طلبتِه:
1. راسلينا على [واتساب](https://wa.me/201228399840) **خلال ٤٨ ساعة من الاستلام** مع رقم الطلب وصور واضحة للمنتج والعبوة.
2. سنرتب لكِ استبدالًا مجانيًا أو استرداد المبلغ بالكامل — حسب اختيارك. وفي هذه الحالة **نتحمل نحن كل مصاريف الشحن**.

## طريقة طلب الاسترجاع

1. راسلينا على [واتساب](https://wa.me/201228399840) مع رقم الطلب والمنتج الذي تريدين استرجاعه.
2. سنؤكد لكِ إذا كان المنتج قابلًا للاسترجاع، ونرتب استلامه أو نوضح لكِ طريقة إرساله.
3. بعد استلام المنتج وفحصه، سنؤكد لكِ استرداد المبلغ.

في حالات الاسترجاع التي ليست بسبب خطأ من جانبنا (مثلًا إذا غيّرتِ رأيك في منتج غير مفتوح)، تتحملين مصاريف شحن الإرجاع، ولا يتم رد مصاريف الشحن الأصلية.

## استرداد المبالغ

- **الدفع الإلكتروني (Paymob):** نرد المبلغ إلى نفس الكارت أو المحفظة التي استخدمتِها. بعد إصدار الاسترداد يظهر المبلغ عادةً خلال **٧–١٤ يوم عمل** حسب البنك أو مزود المحفظة.
- **الدفع عند الاستلام:** نرد المبلغ عن طريق محفظة إلكترونية أو إنستاباي أو تحويل بنكي — حسب ما تفضلين.
- نصدر الاسترداد خلال **٧ أيام** من استلام المنتج المرتجع والموافقة عليه (أو من الموافقة على طلبك في حالة المنتج التالف أو الخاطئ).
- إذا ألغيتِ الطلب قبل شحنه، تستردين كامل المبلغ المدفوع.

## الاستبدال

عايزة منتج تاني بدل اللي طلبتيه؟ قولي لنا عند طلب الاسترجاع، وسنستبدله بعد استلام المنتج الأصلي، وفقًا لنفس الشروط السابقة.

## أسئلة؟

إحنا هنا عشانك — راسلينا على [واتساب](https://wa.me/201228399840) أو اتصلي على **01228399840**، من السبت إلى الخميس، من ١١ صباحًا حتى ٩ مساءً.$md$,
'How to return a Lovely Girl product, what can be returned, and how refunds work.',
'طريقة استرجاع منتجات لافلي جيرل، وما يمكن استرجاعه، وطريقة استرداد المبالغ.')
on conflict (slug) do update set
  title_en = excluded.title_en, title_ar = excluded.title_ar,
  body_en = excluded.body_en, body_ar = excluded.body_ar,
  meta_description_en = excluded.meta_description_en, meta_description_ar = excluded.meta_description_ar;

-- The combined page is replaced by the two pages above.
delete from public.content_pages where slug = 'shipping-returns';

-- Footer: four policy links.
update public.website_settings
   set value = jsonb_set(value, '{policy_links}', '[
     {"url":"/pages/shipping","label_en":"Shipping Policy","label_ar":"سياسة الشحن"},
     {"url":"/pages/returns","label_en":"Returns & Refunds","label_ar":"الاسترجاع والاسترداد"},
     {"url":"/pages/privacy","label_en":"Privacy Policy","label_ar":"سياسة الخصوصية"},
     {"url":"/pages/terms","label_en":"Terms & Conditions","label_ar":"الشروط والأحكام"}
   ]'::jsonb)
 where key = 'footer';

-- FAQ answer pointed at the old combined page.
update public.faqs
   set answer_en = 'Yes — unopened products can be returned within 14 days of delivery, and we replace or refund anything that arrives damaged or wrong. See our Returns & Refunds page for the details.',
       answer_ar = 'أيوه — المنتجات غير المفتوحة يمكن استرجاعها خلال ١٤ يومًا من الاستلام، وأي منتج يوصل تالف أو غلط بنستبدله أو نرجّع فلوسه. التفاصيل في صفحة الاسترجاع والاسترداد.'
 where question_en = 'Can I return a product?';
