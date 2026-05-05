<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\AttributeType;
use App\Models\AttributeValue;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [

            // ── Laptops ──────────────────────────────────────────────────

            [
                'name'        => 'HP EliteBook 840 G9',
                'description' => 'Ultrabook professionnel 14 pouces, idéal pour les professionnels en déplacement. Écran IPS Full HD, clavier rétroéclairé, lecteur d\'empreinte digitale.',
                'category'    => 'laptop',
                'images'      => [
                    'https://picsum.photos/seed/hp840-1/600/400',
                    'https://picsum.photos/seed/hp840-2/600/400',
                ],
                'variants'    => [
                    ['ram' => '8GB',  'ssd' => '256GB', 'cpu' => 'Intel i5', 'price' => 520000, 'stock' => 4],
                    ['ram' => '16GB', 'ssd' => '512GB', 'cpu' => 'Intel i5', 'price' => 680000, 'stock' => 3],
                    ['ram' => '16GB', 'ssd' => '512GB', 'cpu' => 'Intel i7', 'price' => 820000, 'stock' => 2],
                ],
            ],

            [
                'name'        => 'Dell Latitude 5530',
                'description' => 'PC portable robuste 15,6 pouces conçu pour un usage intensif en entreprise. Certification MIL-STD-810H, autonomie jusqu\'à 12h.',
                'category'    => 'laptop',
                'images'      => [
                    'https://picsum.photos/seed/dell5530-1/600/400',
                    'https://picsum.photos/seed/dell5530-2/600/400',
                ],
                'variants'    => [
                    ['ram' => '8GB',  'ssd' => '256GB', 'cpu' => 'Intel i5', 'price' => 490000, 'stock' => 5],
                    ['ram' => '16GB', 'ssd' => '512GB', 'cpu' => 'Intel i7', 'price' => 750000, 'stock' => 3],
                    ['ram' => '32GB', 'ssd' => '1TB',   'cpu' => 'Intel i7', 'price' => 980000, 'stock' => 1],
                ],
            ],

            // ── Desktops ─────────────────────────────────────────────────

            [
                'name'        => 'PC Bureau HP ProDesk 400 G9',
                'description' => 'Tour compacte haute performance pour usage professionnel. Format SFF, faible consommation, silencieux.',
                'category'    => 'desktop',
                'images'      => [
                    'https://picsum.photos/seed/hpdesk-1/600/400',
                ],
                'variants'    => [
                    ['ram' => '8GB',  'ssd' => '256GB', 'cpu' => 'Intel i3', 'price' => 380000, 'stock' => 6],
                    ['ram' => '16GB', 'ssd' => '512GB', 'cpu' => 'Intel i5', 'price' => 520000, 'stock' => 4],
                    ['ram' => '32GB', 'ssd' => '1TB',   'cpu' => 'Intel i7', 'price' => 750000, 'stock' => 2],
                ],
            ],

            // ── Accessoires ───────────────────────────────────────────────

            [
                'name'        => 'Souris Logitech MX Master 3S',
                'description' => 'Souris ergonomique sans fil pour productivité maximale. Capteur 8000 DPI, molette MagSpeed, autonomie 70 jours.',
                'category'    => 'accessoire',
                'images'      => [
                    'https://picsum.photos/seed/mxmaster-1/600/400',
                    'https://picsum.photos/seed/mxmaster-2/600/400',
                ],
                'variants'    => [
                    ['couleur' => 'Noir',  'price' => 45000, 'stock' => 12],
                    ['couleur' => 'Gris',  'price' => 45000, 'stock' => 8],
                    ['couleur' => 'Blanc', 'price' => 47000, 'stock' => 5],
                ],
            ],

            [
                'name'        => 'Clavier Mécanique Keychron K2',
                'description' => 'Clavier mécanique compact 75% sans fil compatible Mac/Windows. Rétroéclairage RGB, switches hot-swappable.',
                'category'    => 'accessoire',
                'images'      => [
                    'https://picsum.photos/seed/keychron-1/600/400',
                ],
                'variants'    => [
                    ['switch' => 'Red (Linéaire)',   'price' => 55000, 'stock' => 7],
                    ['switch' => 'Brown (Tactile)',  'price' => 55000, 'stock' => 6],
                    ['switch' => 'Blue (Clicky)',    'price' => 55000, 'stock' => 4],
                ],
            ],

            [
                'name'        => 'Écran 24" Dell P2422H',
                'description' => 'Moniteur IPS Full HD 24 pouces, bords ultra-fins, réglable en hauteur. Parfait pour le travail au bureau.',
                'category'    => 'accessoire',
                'images'      => [
                    'https://picsum.photos/seed/dellp24-1/600/400',
                    'https://picsum.photos/seed/dellp24-2/600/400',
                ],
                'variants'    => [
                    ['connectique' => 'HDMI + VGA',       'price' => 185000, 'stock' => 5],
                    ['connectique' => 'HDMI + DisplayPort','price' => 210000, 'stock' => 3],
                ],
            ],

            // ── Composants ────────────────────────────────────────────────

            [
                'name'        => 'SSD Samsung 870 EVO',
                'description' => 'SSD SATA III 2,5 pouces. Vitesse de lecture séquentielle jusqu\'à 560 Mo/s. Compatible avec la majorité des PC et laptops.',
                'category'    => 'composant',
                'images'      => [
                    'https://picsum.photos/seed/ssd870-1/600/400',
                ],
                'variants'    => [
                    ['stockage' => '250GB', 'price' => 32000,  'stock' => 15],
                    ['stockage' => '500GB', 'price' => 52000,  'stock' => 12],
                    ['stockage' => '1TB',   'price' => 95000,  'stock' => 8],
                    ['stockage' => '2TB',   'price' => 180000, 'stock' => 4],
                ],
            ],

            [
                'name'        => 'RAM Kingston Fury Beast DDR4',
                'description' => 'Barrette mémoire DDR4 haute performance pour PC de bureau. Fréquence 3200 MHz, profil XMP 2.0.',
                'category'    => 'composant',
                'images'      => [
                    'https://picsum.photos/seed/ramkingston-1/600/400',
                ],
                'variants'    => [
                    ['capacité' => '8GB',  'price' => 28000, 'stock' => 20],
                    ['capacité' => '16GB', 'price' => 52000, 'stock' => 15],
                    ['capacité' => '32GB', 'price' => 98000, 'stock' => 6],
                ],
            ],

        ];

        // ── Types d'attributs ─────────────────────────────────────────────

        $attrTypeCache  = []; // ['RAM' => AttributeType]
        $attrValueCache = []; // ['RAM|16GB' => AttributeValue]

        $getType = function (string $name) use (&$attrTypeCache) {
            return $attrTypeCache[$name]
                ??= AttributeType::firstOrCreate(['name' => $name]);
        };

        $getValue = function (string $typeName, string $value) use (&$attrValueCache, $getType) {
            $key = "{$typeName}|{$value}";
            return $attrValueCache[$key]
                ??= AttributeValue::firstOrCreate([
                    'attribute_type_id' => $getType($typeName)->id,
                    'value'             => $value,
                ]);
        };

        // ── Insertion ─────────────────────────────────────────────────────

        foreach ($products as $data) {
            $product = Product::create([
                'name'        => $data['name'],
                'description' => $data['description'],
                'category'    => $data['category'],
            ]);

            // Images globales
            foreach ($data['images'] as $order => $url) {
                ProductImage::create([
                    'product_id' => $product->id,
                    'path'       => $url,
                    'order'      => $order,
                ]);
            }

            // Variantes
            foreach ($data['variants'] as $variantData) {
                $price = $variantData['price'];
                $stock = $variantData['stock'];

                $variant = ProductVariant::create([
                    'product_id' => $product->id,
                    'price'      => $price,
                    'stock'      => $stock,
                    'available'  => $stock > 0,
                ]);

                // Attributs (tout sauf price et stock)
                $attrs = array_diff_key($variantData, array_flip(['price', 'stock']));
                $valueIds = [];

                foreach ($attrs as $typeName => $value) {
                    $typeName  = ucfirst($typeName); // ram → RAM → on normalise
                    $typeName  = match(strtolower($typeName)) {
                        'ram'        => 'RAM',
                        'ssd'        => 'Stockage',
                        'cpu'        => 'Processeur',
                        'couleur'    => 'Couleur',
                        'switch'     => 'Switch',
                        'stockage'   => 'Stockage',
                        'capacité'   => 'Capacité',
                        'connectique'=> 'Connectique',
                        default      => ucfirst($typeName),
                    };
                    $valueIds[] = $getValue($typeName, $value)->id;
                }

                $variant->attributeValues()->sync($valueIds);
            }
        }
    }
}