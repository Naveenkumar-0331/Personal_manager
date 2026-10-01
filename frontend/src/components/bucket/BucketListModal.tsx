import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { BucketListItem, Category, Priority, BucketListStatus, Goal } from '../../types';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface BucketListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  itemToEdit?: BucketListItem | null;
}

export const BucketListModal: React.FC<BucketListModalProps> = ({
  isOpen,
  onClose,
  onCreated,
  itemToEdit,
}) => {
  const { showSuccess, showError } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('PERSONAL');
  const [imageUrl, setImageUrl] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [productUrl, setProductUrl] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [targetPurchaseDate, setTargetPurchaseDate] = useState('');
  const [status, setStatus] = useState<BucketListStatus>('WANT');
  const [linkedGoalId, setLinkedGoalId] = useState('');
  const [notes, setNotes] = useState('');
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      apiRequest<Goal[]>('/goals').then(setGoals).catch(() => {});
      if (itemToEdit) {
        setName(itemToEdit.name);
        setDescription(itemToEdit.description || '');
        setCategory(itemToEdit.category);
        setImageUrl(itemToEdit.imageUrl || '');
        setEstimatedPrice(itemToEdit.estimatedPrice ? String(itemToEdit.estimatedPrice) : '');
        setCurrency(itemToEdit.currency || 'INR');
        setProductUrl(itemToEdit.productUrl || '');
        setPriority(itemToEdit.priority);
        setTargetPurchaseDate(itemToEdit.targetPurchaseDate || '');
        setStatus(itemToEdit.status);
        setLinkedGoalId(itemToEdit.linkedGoalId || '');
        setNotes(itemToEdit.notes || '');
      } else {
        resetForm();
      }
    }
  }, [itemToEdit, isOpen]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setCategory('PERSONAL');
    setImageUrl('');
    setEstimatedPrice('');
    setCurrency('INR');
    setProductUrl('');
    setPriority('MEDIUM');
    setTargetPurchaseDate('');
    setStatus('WANT');
    setLinkedGoalId('');
    setNotes('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showError('Validation Error', 'Item name is required');
      return;
    }

    setIsSubmitting(true);
    try {
      const body = {
        name: name.trim(),
        description: description.trim() || undefined,
        category,
        imageUrl: imageUrl.trim() || undefined,
        estimatedPrice: estimatedPrice ? parseFloat(estimatedPrice) : 0,
        currency,
        productUrl: productUrl.trim() || undefined,
        priority,
        targetPurchaseDate: targetPurchaseDate || undefined,
        status,
        linkedGoalId: linkedGoalId || undefined,
        notes: notes.trim() || undefined,
      };

      if (itemToEdit) {
        await apiRequest(`/bucket-list/${itemToEdit.id}`, { method: 'PUT', body: JSON.stringify(body) });
        showSuccess('Wishlist Item Updated', 'Changes saved.');
      } else {
        await apiRequest('/bucket-list', { method: 'POST', body: JSON.stringify(body) });
        showSuccess('Item Added', 'Added to your bucket list wishlist.');
      }

      onCreated();
      onClose();
    } catch (err: any) {
      showError('Failed to save wishlist item', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={itemToEdit ? 'Edit Wishlist Item' : 'Add to Bucket List'}
      subtitle="Track items or experiences you want to buy, save for, or achieve"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Item Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sony Wireless Headphones / Trip to Japan"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Estimated Price</label>
            <input
              type="number"
              step="0.01"
              value={estimatedPrice}
              onChange={(e) => setEstimatedPrice(e.target.value)}
              placeholder="e.g. 12990"
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as BucketListStatus)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="WANT">Want to Buy</option>
              <option value="SAVING">Currently Saving</option>
              <option value="READY_TO_BUY">Ready to Buy</option>
              <option value="PURCHASED">Purchased / Achieved</option>
              <option value="REMOVED">Archived</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="PERSONAL">Personal</option>
              <option value="WORK">Work / Tech</option>
              <option value="STUDY">Education</option>
              <option value="HEALTH">Health & Fitness</option>
              <option value="FINANCE">Finance</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Product URL</label>
          <input
            type="url"
            value={productUrl}
            onChange={(e) => setProductUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Link to Goal</label>
          <select
            value={linkedGoalId}
            onChange={(e) => setLinkedGoalId(e.target.value)}
            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
          >
            <option value="">None</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>{g.title}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Description & Notes</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Why do you want this? Specs, store location, or details..."
            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100 dark:border-stone-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 transition-all"
          >
            {isSubmitting ? 'Saving...' : itemToEdit ? 'Update Item' : 'Add to Wishlist'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
