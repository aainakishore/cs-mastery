#pragma once

namespace Jade
{
    // Pure input policy. The requested state can differ from the last captured pose.
    // Keep this instance with its owner rather than in a global weather singleton.
    class UmbrellaPolicy
    {
    public:
        void SetPrecipitation(bool Wet)
        {
            if (Wet != bWet)
            {
                bWet = Wet;
                ResumeAutomatic();
            }
        }

        void Choose(bool Open)
        {
            bManual = true;
            bWantsOpen = Open;
        }

        void ResumeAutomatic()
        {
            bManual = false;
            bWantsOpen = bWet;
        }

        bool WantsOpen() const { return bWantsOpen; }
        bool IsManual() const { return bManual; }

    private:
        bool bWet = false;
        bool bManual = false;
        bool bWantsOpen = false;
    };
}
