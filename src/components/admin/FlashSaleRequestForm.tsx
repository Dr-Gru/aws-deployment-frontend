import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFlashSaleRequests } from '@/hooks/useFlashSaleRequests';
import { useProducts } from '@/hooks/useProducts';
import { useServices } from '@/hooks/useServices';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { CalendarDays, Package, Users } from 'lucide-react';

interface FlashSaleRequestFormProps {
  onSuccess?: () => void;
}

export const FlashSaleRequestForm: React.FC<FlashSaleRequestFormProps> = ({ onSuccess }) => {
  const { createRequest } = useFlashSaleRequests();
  const { products } = useProducts();
  const { services } = useServices();
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    partner_id: '',
    item_type: 'product', // 'product' or 'service'
    product_id: '',
    service_id: '',
    proposed_title: '',
    proposed_description: '',
    proposed_discount_type: 'percentage',
    proposed_discount_value: 10,
    proposed_start_date: '',
    proposed_end_date: '',
    proposed_stock_limit: '',
    admin_notes: '',
  });

  useEffect(() => {
    fetchPartners();
  }, []);

  useEffect(() => {
    // Auto-generate title when partner and item are selected
    if (formData.partner_id && (formData.product_id || formData.service_id)) {
      const partner = partners.find(p => p.id === formData.partner_id);
      let item;
      
      if (formData.item_type === 'product' && formData.product_id) {
        item = products.find(p => p.id === formData.product_id);
      } else if (formData.item_type === 'service' && formData.service_id) {
        item = services.find(s => s.id === formData.service_id);
      }

      if (partner && item) {
        setFormData(prev => ({
          ...prev,
          proposed_title: `${formData.proposed_discount_value}% OFF ${item.name} by ${partner.business_name}`,
        }));
      }
    }
  }, [formData.partner_id, formData.product_id, formData.service_id, formData.proposed_discount_value, formData.item_type, partners, products, services]);

  const fetchPartners = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, business_name, email, role')
        .in('role', ['vendor', 'retailer', 'manufacturer'])
        .eq('onboarding_status', 'approved')
        .eq('is_suspended', false);

      if (error) throw error;
      setPartners(data || []);
    } catch (error) {
      console.error('Error fetching partners:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch partners',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const requestData = {
        partner_id: formData.partner_id,
        product_id: formData.item_type === 'product' ? formData.product_id : undefined,
        service_id: formData.item_type === 'service' ? formData.service_id : undefined,
        proposed_title: formData.proposed_title,
        proposed_description: formData.proposed_description,
        proposed_discount_type: formData.proposed_discount_type as 'percentage' | 'fixed',
        proposed_discount_value: formData.proposed_discount_value,
        proposed_start_date: formData.proposed_start_date,
        proposed_end_date: formData.proposed_end_date,
        proposed_stock_limit: formData.proposed_stock_limit ? parseInt(formData.proposed_stock_limit) : undefined,
        admin_notes: formData.admin_notes,
      };

      const success = await createRequest(requestData);
      if (success && onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error creating request:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedPartner = partners.find(p => p.id === formData.partner_id);
  const partnerItems = formData.item_type === 'product' 
    ? products.filter(p => p.retailer_id === formData.partner_id)
    : services.filter(s => s.vendor_id === formData.partner_id);

  return (
    <div className="max-h-[80vh] overflow-y-auto">
      <form onSubmit={handleSubmit} className="space-y-6 p-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="partner">Select Partner</Label>
          <Select value={formData.partner_id} onValueChange={(value) => setFormData(prev => ({ ...prev, partner_id: value, product_id: '', service_id: '' }))}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a partner" />
            </SelectTrigger>
            <SelectContent>
              {partners.map((partner) => (
                <SelectItem key={partner.id} value={partner.id}>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    {partner.business_name} ({partner.role})
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="item_type">Item Type</Label>
          <Select value={formData.item_type} onValueChange={(value) => setFormData(prev => ({ ...prev, item_type: value, product_id: '', service_id: '' }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="product">Product</SelectItem>
              <SelectItem value="service">Service</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {formData.partner_id && (
        <div className="space-y-2">
          <Label htmlFor="item">Select {formData.item_type === 'product' ? 'Product' : 'Service'}</Label>
          <Select 
            value={formData.item_type === 'product' ? formData.product_id : formData.service_id} 
            onValueChange={(value) => setFormData(prev => ({ 
              ...prev, 
              [formData.item_type === 'product' ? 'product_id' : 'service_id']: value 
            }))}
          >
            <SelectTrigger>
              <SelectValue placeholder={`Choose a ${formData.item_type}`} />
            </SelectTrigger>
            <SelectContent>
              {partnerItems.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  <div className="flex items-center">
                    <Package className="w-4 h-4 mr-2" />
                    {item.name} - ${item.price}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Proposed Title</Label>
        <Input
          id="title"
          value={formData.proposed_title}
          onChange={(e) => setFormData(prev => ({ ...prev, proposed_title: e.target.value }))}
          placeholder="Flash sale title"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (Optional)</Label>
        <Textarea
          id="description"
          value={formData.proposed_description}
          onChange={(e) => setFormData(prev => ({ ...prev, proposed_description: e.target.value }))}
          placeholder="Additional details about the flash sale"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="discount_type">Discount Type</Label>
          <Select value={formData.proposed_discount_type} onValueChange={(value) => setFormData(prev => ({ ...prev, proposed_discount_type: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage</SelectItem>
              <SelectItem value="fixed">Fixed Amount</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="discount_value">
            Discount Value {formData.proposed_discount_type === 'percentage' ? '(%)' : '($)'}
          </Label>
          <Input
            id="discount_value"
            type="number"
            value={formData.proposed_discount_value}
            onChange={(e) => setFormData(prev => ({ ...prev, proposed_discount_value: parseFloat(e.target.value) || 0 }))}
            min="1"
            max={formData.proposed_discount_type === 'percentage' ? '90' : undefined}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date">Start Date</Label>
          <Input
            id="start_date"
            type="datetime-local"
            value={formData.proposed_start_date}
            onChange={(e) => setFormData(prev => ({ ...prev, proposed_start_date: e.target.value }))}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="end_date">End Date</Label>
          <Input
            id="end_date"
            type="datetime-local"
            value={formData.proposed_end_date}
            onChange={(e) => setFormData(prev => ({ ...prev, proposed_end_date: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="stock_limit">Stock Limit (Optional)</Label>
        <Input
          id="stock_limit"
          type="number"
          value={formData.proposed_stock_limit}
          onChange={(e) => setFormData(prev => ({ ...prev, proposed_stock_limit: e.target.value }))}
          placeholder="Leave empty for unlimited"
          min="1"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="admin_notes">Admin Notes (Optional)</Label>
        <Textarea
          id="admin_notes"
          value={formData.admin_notes}
          onChange={(e) => setFormData(prev => ({ ...prev, admin_notes: e.target.value }))}
          placeholder="Internal notes for the partner"
          rows={3}
        />
      </div>

      {selectedPartner && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Request Summary</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between">
              <span>Partner:</span>
              <span className="font-medium">{selectedPartner.business_name}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount:</span>
              <span className="font-medium">
                {formData.proposed_discount_type === 'percentage' 
                  ? `${formData.proposed_discount_value}% OFF` 
                  : `$${formData.proposed_discount_value} OFF`}
              </span>
            </div>
            {formData.proposed_start_date && formData.proposed_end_date && (
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">
                  {new Date(formData.proposed_start_date).toLocaleDateString()} - {new Date(formData.proposed_end_date).toLocaleDateString()}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onSuccess}>
          Cancel
        </Button>
          <Button type="submit" disabled={loading || !formData.partner_id || !formData.proposed_title}>
            {loading ? 'Sending...' : 'Send Request'}
          </Button>
        </div>
      </form>
    </div>
  );
};