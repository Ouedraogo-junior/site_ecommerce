<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;



Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', fn(Request $request) => $request->user());
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
});


// ── Routes admin (protéger avec auth:sanctum ou similaire) ────────────────
// Décommentez le middleware quand l'authentification est en place
// Route::middleware('auth:sanctum')->group(function () {
Route::group([], function () {
    Route::post('products',          [ProductController::class, 'store']);
    Route::put('products/{product}', [ProductController::class, 'update']);
    Route::delete('products/{product}', [ProductController::class, 'destroy']);
});

// ── Routes publiques ──────────────────────────────────────────────────────
Route::prefix('products')->group(function () {

    // Liste des catégories (avant {product} pour ne pas être capturé comme ID)
    Route::get('categories', [ProductController::class, 'categories']);

    // Liste de tous les produits (filtres: ?category=&search=&available=)
    Route::get('/', [ProductController::class, 'index']);

    // Détail d'un produit
    Route::get('{product}', [ProductController::class, 'show']);
});


