#!/bin/bash
set -e  # Exit immediately if a command exits with a non-zero status
pushd ../
nix develop \
    --extra-experimental-features nix-command \
    --extra-experimental-features flakes \
    --command bash -c "
    
    set -e  # Ensure errors within this subshell also cause an exit

    # Fixing segfaults from parcel
    # https://github.com/parcel-bundler/parcel/issues/10081#issuecomment-2734457881
    export PARCEL_WORKER_BACKEND=process
    
    echo \"---------- Install Build Dependencies ----------\"
    pnpm install --frozen-lockfile --ignore-scripts=false --verbose
    
    echo \"---------- Build ----------\"
    mkdir -p build 
    pnpm run build --verbose

    echo \"---------- Build Directory Contents ----------\"
    ls -l build

" || { echo "Error in build process"; exit 1; }
popd