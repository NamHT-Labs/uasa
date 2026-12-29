#!/bin/bash
# Puts the material of this case into the empty folder in which the agent starts.
set -eu
cp -R "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/incident" .
