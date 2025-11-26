# TO USE THIS NIX DEVELOPMENT FLAKE:
# 1. cd into the frontend directory
# 2. run `nix develop` - this will open a new shell with the dependencies installed
# 3. run `pnpm i` - this will install the npm dependencies
# 4. run `pnpm dev` - this will start the development server

{
  description = "Nix Development Flake for Plasmo Browser Extension";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    { nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            # Node.js and pnpm
            nodejs_20
            pnpm

            # TypeScript and other dev dependencies
            typescript
            nodePackages.typescript-language-server
            nodePackages.eslint

            # Firefox extension developer cli tool
            # To debug firefox, you'll need two terminal sessions:
            #   1. Run `nix develop`, then `pnpm plasmo dev --target=firefox-mv2`
            #   2. Run `nix develop`, then `cd` into the build directory and run `web-ext run`
            # This will open a new firefox window with the extension loaded, and will automatically reload the extension when you make changes
            web-ext
          ];

          shellHook = ''
            clear
            echo "----------------------------------------"
            echo "🚀 Development Dependencies for Browser Extension Development"
            echo "📦 Using pnpm as package manager"
            echo "----------------------------------------"
            echo "📊 Installed Versions:"
            echo "  Node.js: $(node --version)"
            echo "  pnpm: $(pnpm --version)"
            echo "  TypeScript: $(tsc --version)"
            echo "  ESLint: $(eslint --version)"
            echo "----------------------------------------"
          '';
        };
      }
    );
}
