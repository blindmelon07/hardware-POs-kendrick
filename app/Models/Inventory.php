<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property string $quantity_on_hand
 * @property string $quantity_committed
 */
#[Table('inventory')]
#[Fillable(['product_id', 'branch_id', 'quantity_on_hand', 'quantity_committed'])]
class Inventory extends Model
{
    /**
     * @var list<string>
     */
    protected $appends = ['available_quantity'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity_on_hand' => 'decimal:4',
            'quantity_committed' => 'decimal:4',
        ];
    }

    /**
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * @return BelongsTo<Branch, $this>
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /**
     * @return Attribute<float, never>
     */
    protected function availableQuantity(): Attribute
    {
        return Attribute::get(
            fn (): float => (float) $this->quantity_on_hand - (float) $this->quantity_committed,
        );
    }
}
