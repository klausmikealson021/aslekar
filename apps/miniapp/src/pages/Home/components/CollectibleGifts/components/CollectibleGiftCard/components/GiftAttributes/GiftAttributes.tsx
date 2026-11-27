
import type {
  CollectibleGiftAttributes,
  GiftAttribute,
} from "../../../../types/collectibleGift.types";

import "./GiftAttributes.css";

interface GiftAttributesProps {
  attributes: CollectibleGiftAttributes;
}

interface AttributeItemProps {
  label: string;
  attribute?: GiftAttribute;
}

function AttributeItem({
  label,
  attribute,
}: AttributeItemProps) {
  return (
    <div className="gift-attribute">
      <span className="gift-attribute__label">{label}</span>

      <div className="gift-attribute__content">
        {attribute?.media?.url && (
          <img
            src={attribute.media.url}
            alt=""
            className="gift-attribute__image"
          />
        )}

        <span className="gift-attribute__name">
          {attribute?.name ?? "نامشخص"}
        </span>
      </div>

      {attribute?.rarity && (
        <span className="gift-attribute__rarity">
          کمیابی رسمی:{" "}
          {(attribute.rarity.value / 10).toFixed(1)}%
        </span>
      )}
    </div>
  );
}

export default function GiftAttributes({
  attributes,
}: GiftAttributesProps) {
  return (
    <div className="gift-attributes">
      <AttributeItem
        label="MODEL"
        attribute={attributes.model}
      />

      <AttributeItem
        label="PATTERN"
        attribute={attributes.pattern}
      />

      <AttributeItem
        label="BACKDROP"
        attribute={attributes.backdrop}
      />
    </div>
  );
}
