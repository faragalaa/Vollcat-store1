document.addEventListener("DOMContentLoaded", function() {
    const defaultProducts = [
        { 
            id: 1, 
            name: "تيشيرت Vollcat أوفرسايز أسود", 
            category: "تيشيرتات", 
            price: 350,
            oldPrice: 450,
            discount: 22,
            images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400&q=80"] 
        },
        { 
            id: 2, 
            name: "هودي Vollcat فسفوري فاخر", 
            category: "هوديز", 
            price: 650,
            oldPrice: 800,
            discount: 18,
            images: ["https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&q=80"] 
        },
        {
            id: 3,
            name: "بوكسر قطن Vollcat راحة تامة",
            category: "بوكسرات",
            price: 120,
            oldPrice: 150,
            discount: 20,
            images: ["https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400&q=80"]
        },
        {
            id: 4,
            name: "فانلة قطن داخلية بيضاء",
            category: "فانلات وشيلان",
            price: 140,
            oldPrice: null,
            discount: null,
            images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400&q=80"]
        }
    ];

    const TARGET_PHONE = "201201435300";
    let products = JSON.parse(localStorage.getItem('vollcat_products')) || defaultProducts;
    let phoneNumber = localStorage.getItem('vollcat_phone') || TARGET_PHONE;
    let currentUploadedImages = [];
    let cart = [];
    let total = 0;

    let selectedCategory = "الكل";
    let selectedPriceMax = "all";

    function applyCombinedFilters() {
        let filtered = products;

        if (selectedCategory !== "الكل") {
            filtered = filtered.filter(p => p.category === selectedCategory);
        }

        if (selectedPriceMax !== "all") {
            const max = parseFloat(selectedPriceMax);
            if (max === 1000) {
                filtered = filtered.filter(p => p.price > 500);
            } else {
                filtered = filtered.filter(p => p.price <= max);
            }
        }

        const searchQuery = document.getElementById('search-input').value.toLowerCase().trim();
        if (searchQuery) {
            filtered = filtered.filter(p => p.name.toLowerCase().includes(searchQuery));
        }

        renderProducts(filtered);
    }

    function resetForm() {
        document.getElementById('edit-prod-id').value = "";
        document.getElementById('new-prod-name').value = "";
        document.getElementById('new-prod-price').value = "";
        document.getElementById('new-prod-old-price').value = "";
        document.getElementById('new-prod-discount').value = "";
        document.getElementById('new-prod-file').value = "";
        currentUploadedImages = [];
        renderPreviews();
        document.getElementById('form-action-title').innerText = "إضافة منتج جديد";
        document.getElementById('save-prod-btn').innerText = "إضافة للمتجر";
        document.getElementById('cancel-edit-btn').style.display = 'none';
    }

    function renderPreviews() {
        const container = document.getElementById('images-preview-container');
        container.innerHTML = '';
        currentUploadedImages.forEach((imgSrc, idx) => {
            const wrap = document.createElement('div');
            wrap.className = 'preview-thumb-wrapper';
            wrap.innerHTML = `
                <img src="${imgSrc}">
                <button class="remove-thumb-btn" type="button">&times;</button>
            `;
            wrap.querySelector('.remove-thumb-btn').onclick = function() {
                currentUploadedImages.splice(idx, 1);
                renderPreviews();
            };
            container.appendChild(wrap);
        });
    }

    document.getElementById('new-prod-file').onchange = function(e) {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        let processed = 0;
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = function(evt) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const maxWidth = 600;
                    const maxHeight = 600;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > maxWidth) { height *= maxWidth / width; width = maxWidth; }
                    } else {
                        if (height > maxHeight) { width *= maxHeight / height; height = maxHeight; }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    ctx.drawImage(img, 0, 0, width, height);
                    const compressed = canvas.toDataURL('image/jpeg', 0.7);

                    currentUploadedImages.push(compressed);
                    processed++;
                    if (processed === files.length) {
                        renderPreviews();
                    }
                };
                img.src = evt.target.result;
            };
            reader.readAsDataURL(file);
        });
    };

    function renderProducts(items = products) {
        const container = document.getElementById('products-container');
        container.innerHTML = '';

        if (items.length === 0) {
            container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 30px;">لا توجد منتجات مطابقة للفلتر 🔍</div>`;
            return;
        }

        items.forEach((p, index) => {
            const card = document.createElement('div');
            card.className = 'product-card';

            const imgs = (p.images && p.images.length > 0) ? p.images : [p.img || 'https://via.placeholder.com/200/1a1a1a/39ff14?text=Vollcat'];
            
            let badgeHTML = p.discount ? `<span class="discount-badge">-${p.discount}%</span>` : '';

            let galleryHTML = `<div class="product-gallery" id="gallery-${p.id}">
                ${badgeHTML}`;
            
            imgs.forEach((imgUrl, i) => {
                galleryHTML += `<img src="${imgUrl}" class="${i === 0 ? 'active' : ''}" alt="${p.name}">`;
            });

            if (imgs.length > 1) {
                galleryHTML += `
                    <button class="gallery-btn prev"><i class="fa-solid fa-chevron-left"></i></button>
                    <button class="gallery-btn next"><i class="fa-solid fa-chevron-right"></i></button>
                    <div class="gallery-dots">
                        ${imgs.map((_, i) => `<span class="dot ${i === 0 ? 'active' : ''}"></span>`).join('')}
                    </div>
                `;
            }
            galleryHTML += `</div>`;

            let oldPriceHTML = p.oldPrice ? `<span class="old-price">${p.oldPrice} ج.م</span>` : '';

            card.innerHTML = `
                ${galleryHTML}
                <div class="product-info">
                    <span class="product-category-tag">${p.category || 'عام'}</span>
                    <div class="product-title">${p.name}</div>
                    <div class="price-box">
                        <span class="product-price">${p.price} ج.م</span>
                        ${oldPriceHTML}
                    </div>
                    <button class="size-guide-btn trigger-size-guide">
                        <i class="fa-solid fa-ruler-horizontal"></i> المقاسات 📏
                    </button>
                    <div style="display: flex; gap: 4px; margin-bottom: 8px;">
                        <select id="size-${index}" style="flex: 2; padding: 4px; background: #0d0d0d; color: #fff; border: 1px solid var(--border-color); border-radius: 4px; font-size: 0.75rem;">
                            <option value="S">S</option>
                            <option value="M" selected>M</option>
                            <option value="L">L</option>
                            <option value="XL">XL</option>
                        </select>
                        <input type="number" id="qty-${index}" value="1" min="1" max="10" style="flex: 1; padding: 4px; background: #0d0d0d; color: #fff; border: 1px solid var(--border-color); border-radius: 4px; text-align: center; font-size: 0.75rem;">
                    </div>
                    <button class="btn-add">
                        <i class="fa-solid fa-cart-plus"></i> إضافة
                    </button>
                </div>
            `;

            if (imgs.length > 1) {
                let currentImgIdx = 0;
                const galleryEl = card.querySelector(`#gallery-${p.id}`);
                const imgEls = galleryEl.querySelectorAll('img');
                const dotEls = galleryEl.querySelectorAll('.dot');

                const updateGallery = (newIdx) => {
                    imgEls[currentImgIdx].classList.remove('active');
                    dotEls[currentImgIdx].classList.remove('active');
                    currentImgIdx = newIdx;
                    imgEls[currentImgIdx].classList.add('active');
                    dotEls[currentImgIdx].classList.add('active');
                };

                card.querySelector('.gallery-btn.next').onclick = (e) => {
                    e.stopPropagation();
                    let next = (currentImgIdx + 1) % imgs.length;
                    updateGallery(next);
                };

                card.querySelector('.gallery-btn.prev').onclick = (e) => {
                    e.stopPropagation();
                    let prev = (currentImgIdx - 1 + imgs.length) % imgs.length;
                    updateGallery(prev);
                };
            }

            card.querySelector('.trigger-size-guide').onclick = function() {
                document.getElementById('size-guide-modal').classList.add('active');
            };

            card.querySelector('.btn-add').onclick = function() {
                const size = card.querySelector(`#size-${index}`).value;
                const qty = parseInt(card.querySelector(`#qty-${index}`).value) || 1;
                const itemTotal = p.price * qty;

                cart.push({ name: p.name, price: p.price, size, qty, total: itemTotal });
                total += itemTotal;
                document.getElementById('total-price').innerText = total;

                this.innerHTML = `<i class="fa-solid fa-check"></i> (${qty})`;
                this.style.background = '#ffffff';
                setTimeout(() => {
                    this.innerHTML = `<i class="fa-solid fa-cart-plus"></i> إضافة`;
                    this.style.background = 'var(--accent-neon)';
                }, 1000);
            };

            container.appendChild(card);
        });
    }

    function renderAdminProducts() {
        const list = document.getElementById('admin-products-list');
        list.innerHTML = '';
        
        products.forEach((p, index) => {
            const row = document.createElement('div');
            row.className = 'admin-item-row';
            row.innerHTML = `
                <span style="font-size:0.8rem; color:#fff;">${p.name} (${p.price}ج.م)</span>
                <div>
                    <button class="btn-edit">تعديل</button>
                    <button class="btn-delete"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;

            row.querySelector('.btn-edit').onclick = function() {
                document.getElementById('edit-prod-id').value = p.id;
                document.getElementById('new-prod-name').value = p.name;
                document.getElementById('new-prod-category').value = p.category || 'تيشيرتات';
                document.getElementById('new-prod-price').value = p.price;
                document.getElementById('new-prod-old-price').value = p.oldPrice || '';
                document.getElementById('new-prod-discount').value = p.discount || '';
                
                currentUploadedImages = p.images ? [...p.images] : (p.img ? [p.img] : []);
                renderPreviews();

                document.getElementById('form-action-title').innerText = "تعديل المنتج الحالي";
                document.getElementById('save-prod-btn').innerText = "حفظ التعديلات";
                document.getElementById('cancel-edit-btn').style.display = 'block';
            };

            row.querySelector('.btn-delete').onclick = function() {
                if (confirm(`حذف "${p.name}"؟`)) {
                    products.splice(index, 1);
                    localStorage.setItem('vollcat_products', JSON.stringify(products));
                    applyCombinedFilters();
                    renderAdminProducts();
                }
            };

            list.appendChild(row);
        });
    }

    document.getElementById('save-prod-btn').onclick = function() {
        const editId = document.getElementById('edit-prod-id').value;
        const name = document.getElementById('new-prod-name').value.trim();
        const category = document.getElementById('new-prod-category').value;
        const price = parseFloat(document.getElementById('new-prod-price').value);
        const oldPrice = parseFloat(document.getElementById('new-prod-old-price').value) || null;
        const discount = parseFloat(document.getElementById('new-prod-discount').value) || null;

        if (!name || isNaN(price)) {
            alert("يرجى إدخال اسم المنتج والسعر!");
            return;
        }

        const fallbackImg = ['https://via.placeholder.com/200/1a1a1a/39ff14?text=Vollcat'];
        const finalImages = currentUploadedImages.length > 0 ? currentUploadedImages : fallbackImg;

        const prodData = { id: editId !== "" ? Number(editId) : Date.now(), name, category, price, oldPrice, discount, images: finalImages };

        if (editId !== "") {
            const idx = products.findIndex(p => p.id == editId);
            if (idx !== -1) products[idx] = prodData;
        } else {
            products.push(prodData);
        }

        localStorage.setItem('vollcat_products', JSON.stringify(products));
        applyCombinedFilters();
        renderAdminProducts();
        resetForm();
        alert("تم الحفظ بنجاح!");
    };

    document.getElementById('cancel-edit-btn').onclick = resetForm;
    document.getElementById('delete-all-btn').onclick = function() {
        if (confirm("حذف كل المنتجات؟")) {
            products = [];
            localStorage.setItem('vollcat_products', JSON.stringify(products));
            applyCombinedFilters();
            renderAdminProducts();
        }
    };

    document.getElementById('btn-admin-trigger').onclick = () => document.getElementById('admin-modal').classList.add('active');
    document.getElementById('close-admin-modal').onclick = () => document.getElementById('admin-modal').classList.remove('active');
    document.getElementById('close-size-modal').onclick = () => document.getElementById('size-guide-modal').classList.remove('active');

    document.getElementById('login-btn').onclick = function() {
        if (document.getElementById('admin-pass-input').value === "152870") {
            document.getElementById('admin-login-view').style.display = 'none';
            document.getElementById('admin-dashboard-view').style.display = 'block';
            document.getElementById('admin-phone-input').value = phoneNumber;
            renderAdminProducts();
        } else {
            alert("الرقم السري غير صحيح!");
        }
    };

    document.getElementById('save-phone-btn').onclick = function() {
        const num = document.getElementById('admin-phone-input').value.trim();
        if (num) {
            phoneNumber = num;
            localStorage.setItem('vollcat_phone', phoneNumber);
            alert("تم حفظ الرقم!");
        }
    };

    document.getElementById('checkout-btn').onclick = function() {
        if (cart.length === 0) { alert("السلة فارغة!"); return; }
        let msg = "🔥 *طلب جديد من متجر Vollcat Store* 🔥\n\n";
        cart.forEach((item, i) => {
            msg += `${i + 1}. ${item.name}\n   - المقاس: *[ ${item.size} ]* | العدد: *[ ${item.qty} ]* | السعر: ${item.total} ج.م\n`;
        });
        msg += `\n*الإجمالي الكلي:* ${total} ج.م\n-----------------------------------\nيرجى تأكيد الطلب 🚚`;
        window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(msg)}`, '_blank');
    };

    document.getElementById('search-input').oninput = applyCombinedFilters;

    document.querySelectorAll('.story-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelectorAll('.story-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            selectedCategory = this.getAttribute('data-category');
            applyCombinedFilters();
        });
    });

    document.querySelectorAll('.price-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            document.querySelectorAll('.price-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            selectedPriceMax = this.getAttribute('data-max');
            applyCombinedFilters();
        });
    });

    const aiChatBtn = document.getElementById('ai-chat-trigger');
    const aiChatWindow = document.getElementById('ai-chat-window');
    const closeAiChat = document.getElementById('close-ai-chat');
    const aiInput = document.getElementById('ai-input');
    const aiSendBtn = document.getElementById('ai-send-btn');
    const aiMessages = document.getElementById('ai-chat-messages');

    aiChatBtn.onclick = () => aiChatWindow.classList.toggle('active');
    closeAiChat.onclick = () => aiChatWindow.classList.remove('active');

    function addAiMessage(text, type) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-msg ${type}`;
        msgDiv.innerText = text;
        aiMessages.appendChild(msgDiv);
        aiMessages.scrollTop = aiMessages.scrollHeight;
    }

    function processAiResponse(userInput) {
        const query = userInput.toLowerCase();
        let reply = "";

        if (query.includes("مقاس") || query.includes("وزن")) {
            reply = "📏 دليل المقاسات:\n- 50-65 كجم: S\n- 65-75 كجم: M\n- 75-85 كجم: L\n- 85-100 كجم: XL";
        } else if (query.includes("شحن") || query.includes("توصيل")) {
            reply = "🚚 الشحن يستغرق من 2 إلى 4 أيام عمل لجميع المحافظات.";
        } else if (query.includes("خصم") || query.includes("سعر")) {
            reply = "🔥 يوجد خصم يصل إلى 40% على العروض الصيفية الحالية!";
        } else {
            reply = "أهلاً بك في Vollcat Store! يمكنك السؤال عن المقاسات، أسعار المنتجات، أو تفاصيل التوصيل.";
        }

        setTimeout(() => addAiMessage(reply, 'bot'), 500);
    }

    aiSendBtn.onclick = function() {
        const text = aiInput.value.trim();
        if (!text) return;
        addAiMessage(text, 'user');
        aiInput.value = '';
        processAiResponse(text);
    };

    aiInput.onkeypress = function(e) {
        if (e.key === 'Enter') aiSendBtn.click();
    };

    applyCombinedFilters();
});