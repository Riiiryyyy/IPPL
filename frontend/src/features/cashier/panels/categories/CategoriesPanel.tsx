/*
 * Copyright (c) 2026 Averion
 * Email: security@averion.id
 *
 * PROPRIETARY LICENSE
 *
 * This software is the confidential and proprietary information of Averion.
 * Unauthorized reproduction, distribution, or modification of this source code
 * is strictly prohibited.
 *
 * WARNING: Modifying this source code without permission is a criminal offense.
 */

import { useState } from 'react';
import {
    Coffee,
    Cookie,
    Croissant,
    CupSoda,
    Grid2X2,
    Layers,
    Plus,
    Pencil,
    Trash2,
    Save,
    X,
} from 'lucide-react';
import { apiService } from '@/services/api';
import SkeletonBox from '@/components/atoms/SkeletonBox';
import type { Category } from '@/core/types';
import { t, tr } from '@/i18n';

const CategoryCardsSkeleton = () => (
    <div className="category-cards-grid">
        {[1, 2, 3, 4].map(i => (
            <div key={i} className="category-card">
                <div className="category-card-icon"><SkeletonBox width="48px" height="48px" style={{ borderRadius: '12px' }} /></div>
                <div className="category-card-info"><SkeletonBox width="80px" height="16px" /><SkeletonBox width="50px" height="12px" /></div>
            </div>
        ))}
    </div>
);

// ==================== Icon Resolver ====================
function getIconComponent(iconName: string) {
    switch (iconName) {
        case 'coffee': return <Coffee size={24} />;
        case 'cookie': return <Cookie size={24} />;
        case 'croissant': return <Croissant size={24} />;
        case 'cup-soda': return <CupSoda size={24} />;
        case 'grid': return <Grid2X2 size={24} />;
        default: return <Layers size={24} />;
    }
}

// ==================== CategoriesPanel ====================
interface CategoriesPanelProps {
    permissions?: string[];
}

function CategoriesPanel({ permissions = [] }: CategoriesPanelProps) {
    const can = (perm: string) => permissions.length === 0 || permissions.includes(perm);
    const [categories, setCategories] = useState<Category[]>(apiService.getRealCategories());
    const [loading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);
    const [formData, setFormData] = useState({ name: '', icon: 'coffee' });

    const reload = () => setCategories(apiService.getRealCategories());

    const handleAdd = () => {
        setEditing(null);
        setFormData({ name: '', icon: 'coffee' });
        setShowModal(true);
    };

    const handleEdit = (cat: Category) => {
        setEditing(cat);
        setFormData({ name: cat.name, icon: cat.icon });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (confirm(t('cat.deleteConfirm'))) {
            try {
                await apiService.deleteCategory(id);
            } catch (e) {
                alert(e instanceof Error ? e.message : t('cat.deleteFail'));
            }
            reload();
        }
    };

    const handleSubmit = async () => {
        try {
            await apiService.saveCategory(editing ? editing.id : null, formData);
        } catch (e) {
            alert(e instanceof Error ? e.message : t('cat.saveFail'));
        }
        setShowModal(false);
        reload();
    };

    return (
        <div className="admin-panel">
            <div className="admin-page-header">
                <div><h2>{t('cat.title')}</h2><p>{t('cat.subtitle')}</p></div>
                {can('category:create') && (
                    <button className="admin-btn primary" onClick={handleAdd}><Plus size={18} /> {t('cat.add')}</button>
                )}
            </div>

            {loading ? <CategoryCardsSkeleton /> : (
                <div className="category-cards-grid">
                    {categories.map(cat => (
                        <div key={cat.id} className="category-card">
                            <div className="category-card-icon">
                                {getIconComponent(cat.icon)}
                            </div>
                            <div className="category-card-info">
                                <span className="category-card-name">{tr(cat.name)}</span>
                                <span className="category-card-icon-name">{cat.icon}</span>
                            </div>
                            {(can('category:update') || can('category:delete')) && (
                                <div className="category-card-actions">
                                    {can('category:update') && <button className="action-btn edit" onClick={() => handleEdit(cat)}><Pencil size={16} /></button>}
                                    {can('category:delete') && <button className="action-btn delete" onClick={() => handleDelete(cat.id)}><Trash2 size={16} /></button>}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="admin-modal" onClick={e => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3>{editing ? t('cat.editTitle') : t('cat.addTitle')}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>
                        <div className="admin-modal-body">
                            <div className="form-group">
                                <label>{t('cat.f.name')}</label>
                                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder={t('cat.f.namePh')} />
                            </div>
                            <div className="form-group">
                                <label>{t('cat.f.icon')}</label>
                                <select value={formData.icon} onChange={e => setFormData({ ...formData, icon: e.target.value })}>
                                    <option value="grid">{t('cat.icon.grid')}</option>
                                    <option value="coffee">{t('cat.icon.coffee')}</option>
                                    <option value="cookie">{t('cat.icon.cookie')}</option>
                                    <option value="croissant">{t('cat.icon.croissant')}</option>
                                    <option value="cup-soda">{t('cat.icon.cupSoda')}</option>
                                </select>
                            </div>
                        </div>
                        <div className="admin-modal-footer">
                            <button className="admin-btn secondary" onClick={() => setShowModal(false)}>{t('c.cancel')}</button>
                            <button className="admin-btn primary" onClick={handleSubmit}><Save size={18} /> {t('c.save')}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CategoriesPanel;
