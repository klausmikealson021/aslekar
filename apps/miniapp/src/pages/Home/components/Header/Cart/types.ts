
export interface CartItemData {
  id: string;
  productId: string;
  title: string;
  description: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  currency: "IRT";
}

export interface CartPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface CartItemProps {
  item: CartItemData;
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  onRemove: (id: string) => void;
}

export interface CartSummaryProps {
  subtotal: number;
  itemCount: number;
  onCheckout: () => void;
}
    