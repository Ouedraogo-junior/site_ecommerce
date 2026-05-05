<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttributeValue extends Model
{
    protected $fillable = ['attribute_type_id', 'value'];

    // Relations
    public function attributeType()
    {
        return $this->belongsTo(AttributeType::class);
    }

    public function productVariants()
    {
        return $this->belongsToMany(ProductVariant::class, 'variant_attribute_values');
    }
}
