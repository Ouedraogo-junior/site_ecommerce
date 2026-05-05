<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 12, 0)->comment('Prix en FCFA');
            $table->enum('category', ['laptop', 'desktop', 'accessoire', 'composant'])
                  ->default('accessoire');
            $table->string('image')->nullable()->comment('Chemin relatif ou URL de l\'image');
            $table->boolean('available')->default(true);
            $table->integer('stock')->default(0);
            $table->timestamps();

            $table->index('category');
            $table->index('available');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
