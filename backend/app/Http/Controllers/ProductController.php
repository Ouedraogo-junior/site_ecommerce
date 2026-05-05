<?php

namespace App\Http\Controllers;

use App\Models\AttributeType;
use App\Models\AttributeValue;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\VariantImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    // ── Index ──────────────────────────────────────────────────────────────

    public function index(Request $request): JsonResponse
    {
        $query = Product::with([
            'images',
            'variants.attributeValues.attributeType',
            'variants.images',
        ]);

        if ($request->filled('category')) $query->byCategory($request->input('category'));
        if ($request->filled('search'))   $query->search($request->input('search'));

        return response()->json(
            $query->orderBy('created_at', 'desc')
                  ->get()
                  ->map(fn($p) => $this->format($p))
        );
    }

    // ── Show ───────────────────────────────────────────────────────────────

    public function show(Product $product): JsonResponse
    {
        $product->load([
            'images',
            'variants.attributeValues.attributeType',
            'variants.images',
        ]);

        return response()->json($this->format($product));
    }

    // ── Store ──────────────────────────────────────────────────────────────

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'category'    => ['required', Rule::in(['laptop', 'desktop', 'accessoire', 'composant'])],

            // Variantes
            'variants'                       => 'required|array|min:1',
            'variants.*.price'               => 'required|numeric|min:0',
            'variants.*.stock'               => 'integer|min:0',
            'variants.*.available'           => 'nullable|in:0,1,true,false',
            'variants.*.sku'                 => 'nullable|string|max:100',
            'variants.*.attributes'          => 'nullable|array',
            'variants.*.attributes.*.type'   => 'required_with:variants.*.attributes|string|max:100',
            'variants.*.attributes.*.value'  => 'required_with:variants.*.attributes|string|max:100',
            'variants.*.images.*'            => 'nullable|file|image|max:4096',
            'variants.*.image_urls.*'        => 'nullable|string|max:500',

            // Images globales du produit
            'product_images.*'               => 'nullable|file|image|max:4096',
            'product_image_urls.*'           => 'nullable|string|max:500',
        ]);

        DB::beginTransaction();
        try {
            $product = Product::create([
                'name'        => $validated['name'],
                'description' => $validated['description'] ?? null,
                'category'    => $validated['category'],
            ]);

            // Images globales
            $this->syncProductImages($request, $product);

            // Variantes
            foreach ($request->input('variants', []) as $i => $variantData) {
                $variant = $product->variants()->create([
                    'price'     => $variantData['price'],
                    'stock'     => $variantData['stock']     ?? 0,
                    'available' => filter_var($variantData['available'] ?? true, FILTER_VALIDATE_BOOLEAN),
                    'sku'       => $variantData['sku'] ?? null,
                ]);

                $this->syncVariantAttributes($variant, $variantData['attributes'] ?? []);
                $this->syncVariantImages($request, $variant, $i);
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }

        return response()->json(
            $this->format($product->load([
                'images',
                'variants.attributeValues.attributeType',
                'variants.images',
            ])),
            201
        );
    }

    // ── Update ─────────────────────────────────────────────────────────────

    public function update(Request $request, Product $product): JsonResponse
    {
        $request->validate([
            'name'        => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'category'    => ['sometimes', Rule::in(['laptop', 'desktop', 'accessoire', 'composant'])],

            'variants'                       => 'sometimes|array|min:1',
            'variants.*.price'               => 'required_with:variants|numeric|min:0',
            'variants.*.stock'               => 'integer|min:0',
            'variants.*.available'           => 'nullable|in:0,1,true,false',
            'variants.*.sku'                 => 'nullable|string|max:100',
            'variants.*.attributes'          => 'nullable|array',
            'variants.*.attributes.*.type'   => 'required_with:variants.*.attributes|string|max:100',
            'variants.*.attributes.*.value'  => 'required_with:variants.*.attributes|string|max:100',
            'variants.*.images.*'            => 'nullable|file|image|max:4096',
            'variants.*.image_urls.*'        => 'nullable|string|max:500',

            'product_images.*'               => 'nullable|file|image|max:4096',
            'product_image_urls.*'           => 'nullable|string|max:500',
            'deleted_images.*'               => 'integer',
        ]);

        DB::beginTransaction();
        try {
            $product->update($request->only(['name', 'description', 'category']));

            // Supprimer images produit marquées
            if ($request->filled('deleted_images')) {
                foreach ($request->input('deleted_images') as $imgId) {
                    $img = ProductImage::find($imgId);
                    if ($img && $img->product_id === $product->id) {
                        $this->deleteFile($img->path);
                        $img->delete();
                    }
                }
            }

            $this->syncProductImages($request, $product);

            // Remplacer toutes les variantes si fournies
            if ($request->has('variants')) {
                // Supprimer les anciennes variantes et leurs fichiers
                foreach ($product->variants()->with('images')->get() as $old) {
                    foreach ($old->images as $img) $this->deleteFile($img->path);
                    $old->delete();
                }

                foreach ($request->input('variants', []) as $i => $variantData) {
                    $variant = $product->variants()->create([
                        'price'     => $variantData['price'],
                        'stock'     => $variantData['stock']     ?? 0,
                        'available' => filter_var($variantData['available'] ?? true, FILTER_VALIDATE_BOOLEAN),
                        'sku'       => $variantData['sku'] ?? null,
                    ]);

                    $this->syncVariantAttributes($variant, $variantData['attributes'] ?? []);
                    $this->syncVariantImages($request, $variant, $i);
                }
            }

            DB::commit();
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur serveur.', 'error' => $e->getMessage()], 500);
        }

        return response()->json(
            $this->format($product->load([
                'images',
                'variants.attributeValues.attributeType',
                'variants.images',
            ]))
        );
    }

    // ── Destroy ────────────────────────────────────────────────────────────

    public function destroy(Product $product): JsonResponse
    {
        foreach ($product->images as $img) $this->deleteFile($img->path);

        foreach ($product->variants()->with('images')->get() as $variant) {
            foreach ($variant->images as $img) $this->deleteFile($img->path);
        }

        $product->delete(); // cascade supprime variants + images via FK

        return response()->json(['message' => 'Produit supprimé.']);
    }

    // ── Categories ─────────────────────────────────────────────────────────

    public function categories(): JsonResponse
    {
        return response()->json([
            ['key' => 'laptop',     'label' => 'Laptops'],
            ['key' => 'desktop',    'label' => 'PC Bureau'],
            ['key' => 'accessoire', 'label' => 'Accessoires'],
            ['key' => 'composant',  'label' => 'Composants'],
        ]);
    }

    // ── Helpers ────────────────────────────────────────────────────────────

    private function syncProductImages(Request $request, Product $product): void
    {
        $order = $product->images()->max('order') ?? -1;

        if ($request->hasFile('product_images')) {
            foreach ($request->file('product_images') as $file) {
                $path = $file->store('products', 'public');
                $product->images()->create(['path' => $path, 'order' => ++$order]);
            }
        }

        foreach ($request->input('product_image_urls', []) as $url) {
            if ($url) $product->images()->create(['path' => $url, 'order' => ++$order]);
        }
    }

    private function syncVariantImages(Request $request, ProductVariant $variant, int $index): void
    {
        $order = -1;
        $files = $request->file("variants.{$index}.images") ?? [];

        foreach ($files as $file) {
            $path = $file->store('variants', 'public');
            $variant->images()->create(['path' => $path, 'order' => ++$order]);
        }

        foreach ($request->input("variants.{$index}.image_urls", []) as $url) {
            if ($url) $variant->images()->create(['path' => $url, 'order' => ++$order]);
        }
    }

    private function syncVariantAttributes(ProductVariant $variant, array $attributes): void
    {
        $valueIds = [];

        foreach ($attributes as $attr) {
            if (empty($attr['type']) || empty($attr['value'])) continue;

            $type = AttributeType::firstOrCreate(['name' => trim($attr['type'])]);
            $value = AttributeValue::firstOrCreate([
                'attribute_type_id' => $type->id,
                'value'             => trim($attr['value']),
            ]);

            $valueIds[] = $value->id;
        }

        // Pivot variant_attribute_values
        $variant->attributeValues()->sync($valueIds);
    }

    private function deleteFile(string $path): void
    {
        if (!str_starts_with($path, 'http')) {
            Storage::disk('public')->delete($path);
        }
    }

    private function format(Product $product): array
    {
        return [
            'id'          => $product->id,
            'name'        => $product->name,
            'description' => $product->description,
            'category'    => $product->category,
            'created_at'  => $product->created_at,
            'updated_at'  => $product->updated_at,

            'images' => $product->images->map(fn($img) => [
                'id'  => $img->id,
                'url' => $this->imageUrl($img->path),
            ])->values(),

            'variants' => $product->variants->map(fn($v) => [
                'id'        => $v->id,
                'price'     => $v->price,
                'stock'     => $v->stock,
                'available' => $v->available,
                'sku'       => $v->sku,

                'attribute_values' => $v->attributeValues->map(fn($a) => [
                    'id'             => $a->id,
                    'value'          => $a->value,
                    'attribute_type' => [
                        'id'   => $a->attributeType->id,
                        'name' => $a->attributeType->name,
                    ],
                ])->values(),

                'images' => $v->images->map(fn($img) => [
                    'id'  => $img->id,
                    'url' => $this->imageUrl($img->path),
                ])->values(),
            ])->values(),
        ];
    }

    private function imageUrl(string $path): string
    {
        return str_starts_with($path, 'http')
            ? $path
            : Storage::disk('public')->url($path);
    }
}