<?php

namespace App\Http\Controllers;

use App\Models\Course;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Exception;

class CourseController extends Controller
{
    /**
     * GET /courses
     * Menampilkan seluruh daftar kursus
     */
    public function index()
    {
        try {
            $courses = Course::all();

            return response()->json([
                'status' => 'success',
                'data' => $courses
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'status' => 'error',
                'error' => 'Gagal mengambil data kursus',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * POST /courses
     * Menyimpan data kursus baru
     */

public function store(Request $request)
{
    $this->validate($request, [
        'judul' => 'required|string',
        'deskripsi' => 'required|string',
        'tanggal' => 'nullable|date',
    ]);

    $course = Course::create([
        'judul' => $request->judul,
        'deskripsi' => $request->deskripsi,
        'tanggal' => Carbon::now()->toDateString(), // otomatis isi tanggal hari ini
    ]);

    return response()->json(['data' => [
        'id' => $course->id,
        'judul' => $course->judul,
        'deskripsi' => $course->deskripsi,
        'tanggal' => $course->tanggal,
    ]], 201);
}

}
