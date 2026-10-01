import React, { useState, useEffect } from 'react';
import { BucketListItem, BucketListStatus } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { BucketListModal } from '../components/bucket/BucketListModal';
import { EmptyState } from '../components/common/EmptyState';
import { ShoppingBag, Plus, ExternalLink, CheckCircle2, Edit3, Trash2 } from 'lucide-react';

export const BucketListPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [items, setItems] = useState<BucketListItem[]>([]);
  const [totalPendingCost, setTotalPendingCost] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<BucketListItem | null>(null);

  const fetchBucketList = async () => {
    try {
      const query = activeFilter === 'ALL' ? '/bucket-list' : `/bucket-list?status=${activeFilter}`;
      const res = await apiRequest<BucketListItem[]>(query);
      const costRes = await apiRequest<{ totalPendingCost: number }>('/bucket-list/total-pending-cost');
      setItems(res);
      setTotalPendingCost(costRes.totalPendingCost || 0);
    } catch (err: any) {
      showError('Failed to load bucket list', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBucketList();
  }, [activeFilter]);

  const handleMarkPurchased = async (item: BucketListItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await apiRequest(`/bucket-list/${item.id}/purchase`, { method: 'PATCH' });
      showSuccess('Marked as Purchased!', `${item.name} added to your achieved wishlist.`);
      fetchBucketList();
    } catch (err: any) {
      showError('Action failed', err.message);
    }
  };

  const handleDeleteItem = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this item from your bucket list?')) return;
    try {
      await apiRequest(`/bucket-list/${id}`, { method: 'DELETE' });
      showSuccess('Item Removed');
      fetchBucketList();
    } catch (err: any) {
      showError('Failed to delete', err.message);
    }
  };

  return (
    <div className="space-y-5 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-teal-600" /> Bucket List & Wishlist
          </h2>
          <p className="text-xs text-stone-500">Track things you want to buy, save for, or experience</p>
        </div>

        <button
          onClick={() => {
            setItemToEdit(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Wishlist Item
        </button>
      </div>

      {/* Total Cost Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-stone-900 text-white p-5 rounded-2xl flex items-center justify-between shadow-md">
        <div>
          <p className="text-xs font-bold text-teal-300 uppercase tracking-wider">Estimated Pending Wishlist Cost</p>
          <p className="text-2xl font-extrabold mt-0.5">
            ₹ {totalPendingCost.toLocaleString()}
          </p>
        </div>
        <ShoppingBag className="w-8 h-8 text-teal-400 opacity-80" />
      </div>

      {/* Status Filters */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-stone-200/80 dark:border-stone-800">
        {[
          { id: 'ALL', label: 'All Items' },
          { id: 'WANT', label: 'Want to Buy' },
          { id: 'SAVING', label: 'Saving' },
          { id: 'READY_TO_BUY', label: 'Ready to Buy' },
          { id: 'PURCHASED', label: 'Purchased' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              activeFilter === tab.id
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border-3 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {items.map((item) => (
            <Card
              key={item.id}
              hoverEffect
              onClick={() => {
                setItemToEdit(item);
                setIsModalOpen(true);
              }}
              className="flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Badge status={item.status} size="sm" />
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => {
                        setItemToEdit(item);
                        setIsModalOpen(true);
                      }}
                      className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteItem(item.id, e)}
                      className="p-1 text-stone-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mt-2 leading-snug">
                  {item.name}
                </h3>

                {item.description && (
                  <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-extrabold text-teal-700 dark:text-teal-300">
                    {item.currency === 'INR' ? '₹' : item.currency} {(item.estimatedPrice || 0).toLocaleString()}
                  </span>

                  {item.status !== 'PURCHASED' && (
                    <button
                      onClick={(e) => handleMarkPurchased(item, e)}
                      className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] rounded-lg border border-emerald-200"
                    >
                      Mark Purchased
                    </button>
                  )}
                </div>

                {item.productUrl && (
                  <a
                    href={item.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-600 hover:underline mt-2"
                  >
                    <ExternalLink className="w-3 h-3" /> View Product Page
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ShoppingBag}
          title="Wishlist empty"
          description="Add items or experiences you want to buy, save toward, or achieve."
          actionLabel="Add Wishlist Item"
          onAction={() => {
            setItemToEdit(null);
            setIsModalOpen(true);
          }}
        />
      )}

      {/* Modal */}
      <BucketListModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={fetchBucketList}
        itemToEdit={itemToEdit}
      />
    </div>
  );
};
