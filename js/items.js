// items.js - إدارة العناصر والمنتجات

// Store items in memory (instead of localStorage)
let items = [
    { id: 1, name: 'item1', cost: 10.00, price: 90.00, stock: 96, sold: 4 },
    { id: 2, name: 'item2', cost: 20.00, price: 110.00, stock: 91, sold: 9 }
];

let editingItemId = null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadItems();
    setupItemFormHandlers();
});

/**
 * Load and display all items in the table
 */
function loadItems() {
    const tbody = document.getElementById('itemsTableBody');
    
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (items.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="py-8 px-4 text-center text-gray-500">
                    لا توجد عناصر. قم بإضافة عنصر جديد.
                </td>
            </tr>
        `;
        return;
    }
    
    items.forEach(item => {
        const row = createItemRow(item);
        tbody.appendChild(row);
    });
}

/**
 * Create a table row for an item
 */
function createItemRow(item) {
    const tr = document.createElement('tr');
    tr.className = 'border-b hover:bg-gray-50 transition';
    tr.dataset.itemId = item.id;
    
    const profit = item.price - item.cost;
    
    tr.innerHTML = `
        <td class="py-4 px-4 font-semibold">${escapeHtml(item.name)}</td>
        <td class="py-4 px-4">${item.cost.toFixed(2)} درهم</td>
        <td class="py-4 px-4">${item.price.toFixed(2)} درهم</td>
        <td class="py-4 px-4 ${profit >= 0 ? 'text-green-600' : 'text-red-600'} font-bold">${profit.toFixed(2)} درهم</td>
        <td class="py-4 px-4">${item.stock}</td>
        <td class="py-4 px-4">${item.sold || 0}</td>
        <td class="py-4 px-4">
            <div class="flex gap-2">
                <button onclick="editItem(${item.id})" class="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition text-sm">
                    تعديل
                </button>
                <button onclick="deleteItem(${item.id})" class="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition text-sm">
                    حذف
                </button>
            </div>
        </td>
    `;
    
    return tr;
}

/**
 * Setup form event handlers
 */
function setupItemFormHandlers() {
    const form = document.getElementById('addItemForm');
    if (form) {
        form.addEventListener('submit', handleAddOrUpdateItem);
    }

    const clearBtn = document.getElementById('clearForm');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearForm);
    }
}

/**
 * Handle adding or updating an item
 */
function handleAddOrUpdateItem(e) {
    e.preventDefault();
    
    const name = document.getElementById('itemName').value.trim();
    const cost = parseFloat(document.getElementById('itemCost').value);
    const price = parseFloat(document.getElementById('itemPrice').value);
    const stock = parseInt(document.getElementById('itemStock').value);
    
    // Validation
    if (!name) {
        showNotification('يرجى إدخال اسم العنصر', 'error');
        return;
    }
    
    if (isNaN(cost) || cost < 0) {
        showNotification('يرجى إدخال تكلفة صحيحة', 'error');
        return;
    }
    
    if (isNaN(price) || price < 0) {
        showNotification('يرجى إدخال سعر بيع صحيح', 'error');
        return;
    }
    
    if (isNaN(stock) || stock < 0) {
        showNotification('يرجى إدخال كمية صحيحة', 'error');
        return;
    }
    
    if (editingItemId) {
        // Update existing item
        const itemIndex = items.findIndex(i => i.id === editingItemId);
        if (itemIndex !== -1) {
            items[itemIndex] = {
                ...items[itemIndex],
                name,
                cost,
                price,
                stock
            };
            showNotification('تم تحديث العنصر بنجاح!', 'success');
            editingItemId = null;
            
            // Update button text back to "إضافة"
            const submitBtn = e.target.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'إضافة العنصر';
                submitBtn.classList.remove('bg-blue-500', 'hover:bg-blue-600');
                submitBtn.classList.add('bg-yellow-400', 'hover:bg-yellow-300');
            }
        }
    } else {
        // Add new item
        const newItem = {
            id: Date.now(),
            name,
            cost,
            price,
            stock,
            sold: 0
        };
        
        items.push(newItem);
        showNotification('تم إضافة العنصر بنجاح!', 'success');
    }
    
    e.target.reset();
    loadItems();
}

/**
 * Edit an item
 */
function editItem(id) {
    const item = items.find(i => i.id === id);
    
    if (!item) {
        showNotification('العنصر غير موجود', 'error');
        return;
    }
    
    // Fill form with item data
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemCost').value = item.cost;
    document.getElementById('itemPrice').value = item.price;
    document.getElementById('itemStock').value = item.stock;
    
    // Set editing mode
    editingItemId = id;
    
    // Change button text to "تحديث"
    const form = document.getElementById('addItemForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.textContent = 'تحديث العنصر';
        submitBtn.classList.remove('bg-yellow-400', 'hover:bg-yellow-300');
        submitBtn.classList.add('bg-blue-500', 'hover:bg-blue-600');
    }
    
    // Scroll to form
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    showNotification('جاري التعديل...', 'info');
}

/**
 * Delete an item
 */
function deleteItem(id) {
    if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) {
        return;
    }
    
    const itemIndex = items.findIndex(i => i.id === id);
    
    if (itemIndex === -1) {
        showNotification('العنصر غير موجود', 'error');
        return;
    }
    
    items.splice(itemIndex, 1);
    showNotification('تم حذف العنصر بنجاح!', 'success');
    loadItems();
}

/**
 * Clear the form
 */
function clearForm() {
    const form = document.getElementById('addItemForm');
    form.reset();
    editingItemId = null;
    
    // Reset button text
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.textContent = 'إضافة العنصر';
        submitBtn.classList.remove('bg-blue-500', 'hover:bg-blue-600');
        submitBtn.classList.add('bg-yellow-400', 'hover:bg-yellow-300');
    }
}

/**
 * Show notification message
 */
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-4 rounded-lg shadow-lg z-50 transition-all duration-300`;
    
    // Set color based on type
    switch(type) {
        case 'success':
            notification.classList.add('bg-green-500', 'text-white');
            break;
        case 'error':
            notification.classList.add('bg-red-500', 'text-white');
            break;
        case 'info':
            notification.classList.add('bg-blue-500', 'text-white');
            break;
        default:
            notification.classList.add('bg-gray-700', 'text-white');
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.opacity = '1';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Get all items (for use in other pages)
 */
function getAllItems() {
    return items;
}

/**
 * Get item by ID
 */
function getItemById(id) {
    return items.find(i => i.id === id);
}

/**
 * Update item stock (when used in invoice)
 */
function updateItemStock(id, quantitySold) {
    const item = items.find(i => i.id === id);
    if (item) {
        item.stock -= quantitySold;
        item.sold = (item.sold || 0) + quantitySold;
        return true;
    }
    return false;
}

// Export functions for use in other files (if using modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getAllItems,
        getItemById,
        updateItemStock
    };
}