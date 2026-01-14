<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Course extends Model {
    protected $fillable = ['judul', 'deskripsi', 'tanggal'];
    public $timestamps = false;
}
