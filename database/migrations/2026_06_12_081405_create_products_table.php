<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('sku')->unique();
            $table->string('barcode')->nullable()->index();
            $table->string('name');
            $table->text('description')->nullable();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('base_uom_id')->constrained('units_of_measure');
            $table->decimal('cost_price', 12, 4)->default(0);
            $table->decimal('selling_price', 12, 4)->default(0);
            $table->decimal('contractor_price', 12, 4)->nullable();
            $table->decimal('wholesale_price', 12, 4)->nullable();
            $table->decimal('reorder_point', 12, 4)->default(0);
            $table->decimal('reorder_qty', 12, 4)->default(0);
            $table->boolean('is_vat_inclusive')->default(false);
            $table->boolean('track_serial')->default(false);
            $table->enum('status', ['active', 'inactive', 'discontinued'])->default('active');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
