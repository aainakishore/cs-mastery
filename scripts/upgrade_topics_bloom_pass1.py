#!/usr/bin/env python3
"""Compatibility entrypoint for the first Bloom backfill pass.

The full idempotent implementation lives in bloom_upgrade.py. Keep this file
because the rollout documentation names it as the Phase 3 command.
"""
from bloom_upgrade import main


if __name__ == "__main__":
    main()
