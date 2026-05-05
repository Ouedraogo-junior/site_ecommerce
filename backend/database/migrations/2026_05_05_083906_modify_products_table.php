<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Désactiver temporairement les contraintes FK (important pour SQLite)
        Schema::disableForeignKeyConstraints();

        // Supprimer les index si existants (important pour SQLite)
        try {
            Schema::table('products', function (Blueprint $table) {
                $table->dropIndex('products_available_index');
            });
        } catch (\Exception $e) {
            // Ignore si l'index n'existe pas
        }

        Schema::table('products', function (Blueprint $table) {
            $columns = Schema::getColumnListing('products');

            $toDrop = [];

            foreach (['price', 'stock', 'available', 'image', 'image_path'] as $col) {
                if (in_array($col, $columns)) {
                    $toDrop[] = $col;
                }
            }

            if (!empty($toDrop)) {
                $table->dropColumn($toDrop);
            }
        });

        Schema::enableForeignKeyConstraints();
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {

            if (!Schema::hasColumn('products', 'price')) {
                $table->decimal('price', 12, 0)->comment('Prix en FCFA');
            }

            if (!Schema::hasColumn('products', 'stock')) {
                $table->integer('stock')->default(0);
            }

            if (!Schema::hasColumn('products', 'available')) {
                $table->boolean('available')->default(true);
            }

            if (!Schema::hasColumn('products', 'image')) {
                $table->string('image')->nullable();
            }

            if (!Schema::hasColumn('products', 'image_path')) {
                $table->string('image_path')->nullable();
            }
        });
    }
};
