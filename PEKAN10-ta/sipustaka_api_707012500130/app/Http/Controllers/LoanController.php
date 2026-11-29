<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLoanRequest;
use App\Http\Requests\UpdateLoanRequest;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LoanController extends Controller
{
    // GET /api/loans - peminjaman milik user yang login
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $request->user()->loans()->with('book')->latest()->get()
        );
    }

    // POST /api/loans - user_id otomatis dari token
    public function store(StoreLoanRequest $request): JsonResponse
    {
        $data = array_merge(['status' => 'Dipinjam'], $request->validated());
        $loan = $request->user()->loans()->create($data);

        return response()->json($loan->load('book'), 201);
    }

    // GET /api/loans/{id}
    public function show(Request $request, int|string $id): JsonResponse
    {
        return response()->json($this->findOwnedLoan($request, $id)->load('book'));
    }

    // PATCH /api/loans/{id}
    public function update(UpdateLoanRequest $request, int|string $id): JsonResponse
    {
        $loan = $this->findOwnedLoan($request, $id);
        $loan->update($request->validated());

        return response()->json($loan->load('book'));
    }

    // DELETE /api/loans/{id}
    public function destroy(Request $request, int|string $id): JsonResponse
    {
        $this->findOwnedLoan($request, $id)->delete();
        return response()->json(['message' => 'Peminjaman berhasil dihapus']);
    }

    private function findLoan(int|string $id): Loan
    {
        $loan = Loan::find($id);
        if (! $loan) {
            abort(404, 'Peminjaman tidak ditemukan');
        }
        return $loan;
    }

    // Hanya pemilik peminjaman yang boleh lanjut
    private function findOwnedLoan(Request $request, int|string $id): Loan
    {
        $loan = $this->findLoan($id);
        if ($loan->user_id != $request->user()->id) {
            abort(403, 'Anda tidak memiliki izin untuk mengubah peminjaman ini');
        }
        return $loan;
    }
}