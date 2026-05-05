<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductVariant extends Model
{
    protected $fillable = [
        'product_id',
        'price',
        'stock',
        'available',
        'sku',
    ];

    protected $casts = [
        'price'     => 'decimal:0',
        'stock'     => 'integer',
        'available' => 'boolean',
    ];

    // Relations
    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function attributeValues()
    {
        return $this->belongsToMany(AttributeValue::class, 'variant_attribute_values');
    }

    public function images()
    {
        return $this->hasMany(VariantImage::class)->orderBy('order');
    }
}
