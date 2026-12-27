---
title: "NixOS and COSMIC as a daily driver"
description: "I've just switched to using a different Linux distro and with a new desktop environment, and I'm really happy with the results. Here's a bit more about NixOS and the COSMIC desktop"
tags: 
  - linux
datePublished: 2026-12-27
---
In 2023 I wrote how I was switching from Ubuntu to Pop!_OS. It wasn't a huge change since Pop is based on Ubuntu, but I really appreciate the aesthetic of System76 and really like their computers.

Since then I've still been distro hopping a bit, I tried Arch and a few others, but didn't stick with them for whatever reason. I don't have a huge reason for supporting Ubuntu other than it is faily user friendly so my kids can navigate around it when they need to.

## Downsides to Omarchy

However I did notice the hype around Omarchy and wanted to see what all the fuss was about. The aesthetic is really nice, and one thing I really liked from the off was theming and also how PWAs were available in the system.

Once I got past those features I looked at how I could customise a few more things, and that's when I started to feel completely out of my depth.

I'm not someone who has masses of time on their hands and did not want to learn the syntax Omarchy uses for it's config files. This is going to seem a bit hypocritical in a minute I know, but I don't see a strong reason for learning Lua.

Tangenitally I've been following two other developments that I have found go rather well together.

## COSMIC the new kid on the block

COSMIC has been fun to watch. It's given me renewed interest in the software development lifecycle as I've followed it from early days until it's recent v1 release.

Being familiar with the team behind it, I thought it could prove to be a refreshing change to the existing desktop environments available to users currently and installed one of the first alpha versions. Yes, it was pretty rough round the edges but I could see what the developers were going for, and I liked where it was heading.

As of v1 it still lacks a few bangs and whistles that other environments have but for me, I am very happy with how configurable it is: I can use the Super key like Omarchy to get to files, configuration and applications I've installed. That's the main thing I ask from a desktop: to stay out of my way (and It's why I switched away from Microsoft and Apple).

## PWAs in COSMIC

The other thing I require of my OS is PWAs: the ability to install websites so that I can access them like I would an application installed from a package manager.

[PWAs For Firefox has been great at this](https://github.com/filips123/PWAsForFirefox). I can easily install sites I use regularly (apart from YouTube, which itself makes me wonder why I still use it).

## Usefulness of NixOS

I configure my servers with NixOS. This is because as a declarative operating system, I know that I can copy desired parts from my **configuration.nix** file to a new computer and quickly replace the server without having to walk through loads of manual configuration.

There's slightly less to worry about from a security point of view as well: if an attacker gets in then changing the system configuration requires root privileges and a reboot to take effect, otherwise the attacker loses persistence when the computer is shut down.

I never thought it would be a good system for personal computer use until I recently decided to try it, and I must say I don't hate it at all.

It's significantly different to configure a machine for software development than it is a hobby server for music and the like; so here are a few things I had to research and figure out on my own in the hopes that it'll save you time if you decide to go down this route.

### Age of Packages

Since package management is significantly different from other Linux systems, some of the packages I found were a lot older than I needed them to be. For example, when I tried to use the Firefox PWA tool I mentioned above, I kept getting warnings about the runtime being outdated.

I didn't want to pull all of my packages from the _unstable_ release branch, but I fond a way around the problem using Nix Flakes: all I neeed was a **flake.nix** file in the same directory as my **configuration.nix**, and to add this content:

```nix
{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11"; # Your stable version
    nixos-unstable.url = "github:NixOS/nixpkgs/nixos-unstable"; # Unstable branch
  };

  outputs = { self, nixpkgs, nixos-unstable, ... }@ inputs: {
    nixosConfigurations.servername = nixpkgs.lib.nixosSystem { # replace servername
      system = "x86_64-linux";
      modules = [ ./configuration.nix ];
      # Pass unstable packages into your configuration arguments
      specialArgs = {
        pkgs-unstable = import nixos-unstable {
          system = "x86_64-linux";
          config.allowUnfree = true; # Match your config preferences
        };
      };
    };
  };
}
```

As far as I understand it, this tells NixOS to pull from the unstable release branch on demand. To use it, I reference it at the top of my configuration.nix:

```nix
{ config, pkgs, pkgs-unstable, ... }:
```
And then later in my packages, prefix the package I want to pull from unstable:

```nix
{
  environment.systemPackages = with pkgs; [
    vim
    pkgs-unstable.firefoxpwa
  ];
}
```

### Typefaces

Fonts in NixOS are also packages, which makes things easy. You can install the whole of Google's Font library directly ... but if you want to avoid that you can also specify individual fonts like this:

```nix
{
  fonts.packages = with pkgs; [
    roboto
    open-sans
    lato
    montserrat
    inter
    eb-garamond
    cabin
    helvetica-neue-lt-std
  ];
}
```
I also manually installed some fonts I have bought in the past, they seem to persist just by installing them the normal way (open the file, click 'install now', job done.)

### Terminal tools

I am used to using ZSH with Oh My Zsh for decades now. It's quite possible to use it in NixOS too. The installer seemed to work fine using `curl`, but you can do it manually if you want:

```nix
{
  programs.zsh = {
    enable = true;
    autosuggestions.enable = true;
    syntaxHighlighting.enable = true;
    ohMyZsh = {
      enable = true;
      theme = "linuxonly";
      plugins = [ "git" "z" ];
    };
  };
}
```
With this there was only one issue, which took me a while to debug: two versions of Node.JS were present on my system.

### Issues with NodeJS

In my packages I specified `nodejs_latest`, which as you expect resolves to the latest version of NodeJS, which is perfect for my development needs. However another package (I think Netlify CLI) previously installed NodeJS v19, which then caused issues with my project dependencies.

This took ages to debug, which ended up that it was still referenced somewhere by a Nix Store, a garbage collection issue more than anything.

## A fully functional system

With this set up I am able to do everything I used to do on Pop!_os, and feel like I'm more in control of my setup too, which is great for my peace of mind given everything happening in the computer world at the minute.
