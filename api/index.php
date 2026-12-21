<?php

use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Ensure writable /tmp storage directories exist on Vercel's read-only filesystem
$tmpStorage = '/tmp/storage';
foreach ([
    "{$tmpStorage}/app/public",
    "{$tmpStorage}/framework/views",
    "{$tmpStorage}/framework/cache/data",
    "{$tmpStorage}/framework/sessions",
    "{$tmpStorage}/logs",
] as $dir) {
    if (! is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
}

// If using SQLite on Vercel without an external DB, copy bundled database.sqlite into writable /tmp
$bundledSqlite = __DIR__.'/../database/database.sqlite';
$tmpSqlite = '/tmp/database.sqlite';
if (
    (getenv('DB_CONNECTION') ?: 'sqlite') === 'sqlite'
    && file_exists($bundledSqlite)
    && ! file_exists($tmpSqlite)
) {
    copy($bundledSqlite, $tmpSqlite);
}

require __DIR__.'/../vendor/autoload.php';

/** @var \Illuminate\Foundation\Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->useStoragePath($tmpStorage);

$app->handleRequest(Request::capture());
