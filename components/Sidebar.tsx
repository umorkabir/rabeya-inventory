import React, { useState, useMemo, useEffect, useContext } from 'react';
import { Page, NavGroupConfig } from '../types';
import Icon from './Icon';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import Tooltip from './common/Tooltip';
import { useSettings } from '../context/SettingsContext';
import { DataContext } from '../context/DataContext';
import { navIcons } from '../config/navIcons';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (isOpen: boolean) => void;
}

interface NavItemProps {
  page: Page;
  label: string;
  icon?: React.ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  collapsed: boolean;
  subItem?: boolean;
}

interface NavGroupProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  collapsed: boolean;
  isOpen: boolean;
  onToggle: () => void;
  hasActiveChild: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ page, label, icon, currentPage, onNavigate, collapsed, subItem = false }) => {
  const isActive = currentPage === page;

  const content = (
    <div
      className={`relative flex items-center w-full text-left p-2.5 rounded-lg transition-colors duration-200 text-sm font-medium ${
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-text-secondary hover:bg-subtle hover:text-text-primary'
      }`}
    >
      {isActive && <div className="absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-full"></div>}
      {icon && <Icon className="w-5 h-5 flex-shrink-0">{icon}</Icon>}
      {!collapsed && <span className={`ml-3 truncate ${isActive ? 'font-semibold' : ''}`}>{label}</span>}
    </div>
  );

  return (
    <li>
      <button onClick={() => onNavigate(page)} className="w-full">
        {collapsed && !subItem ? (
          <Tooltip text={label} position="right">
            {content}
          </Tooltip>
        ) : (
          content
        )}
      </button>
    </li>
  );
};

const NavGroup: React.FC<NavGroupProps> = ({ title, icon, children, collapsed, isOpen, onToggle, hasActiveChild }) => {
  if (collapsed) {
    return (
      <div className="relative group">
        <Tooltip text={title} position="right">
          <div className={`p-2.5 my-1 rounded-lg flex items-center w-full ${hasActiveChild ? 'bg-primary/10 text-primary' : 'text-text-secondary'}`}>
            <Icon className="w-5 h-5">{icon}</Icon>
          </div>
        </Tooltip>
        <div className="absolute left-full top-0 ml-2 w-48 bg-card border-border border rounded-lg p-2 hidden group-hover:block shadow-xl z-30">
          <p className="px-2.5 py-1 text-xs font-semibold text-text-secondary">{title}</p>
          <ul className="space-y-1">{children}</ul>
        </div>
      </div>
    );
  }

  return (
    <li>
      <button
        onClick={onToggle}
        className={`flex items-center justify-between w-full p-2.5 text-left rounded-lg transition-colors duration-200 text-sm font-medium ${hasActiveChild ? 'text-text-primary' : 'text-text-secondary hover:bg-subtle hover:text-text-primary'}`}
        aria-expanded={isOpen}
      >
        <div className="flex items-center">
          <Icon className="w-5 h-5">{icon}</Icon>
          <span className={`ml-3 ${hasActiveChild ? 'font-semibold' : ''}`}>{title}</span>
        </div>
        <Icon className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" /></svg>
        </Icon>
      </button>
      {isOpen && <ul className="space-y-1 mt-1 pl-4 animate-fade-in-up">{children}</ul>}
    </li>
  );
};

const systemPages: Page[] = ['system_general', 'system_profile', 'system_user_management', 'system_roles', 'system_payment_methods', 'system_print', 'system_hardware', 'system_data', 'system_audit_log', 'system_trash', 'system_custom_fields', 'system_license', 'system_security', 'system_interface_editor', 'system_controls', 'system_theme_editor'];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, collapsed, setCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const { user } = useAuth();
  const { t } = useLocalization();
  const { settings } = useSettings();
  const { navConfig } = useContext(DataContext);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const { role } = user || {};
  const isPowerUser = role === 'admin' || role === 'developer';
  const isDeveloper = role === 'developer';

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    if (isMobileOpen) setIsMobileOpen(false);
  };
  
  const commonProps = { currentPage, onNavigate: handleNavigate, collapsed };

  const filteredNavGroups = useMemo(() => {
    return navConfig
      .filter(g => g.isVisible && (isPowerUser || !g.adminOnly))
      .map(group => ({
        ...group,
        children: group.children.filter(c => c.isVisible && (isPowerUser || !c.adminOnly))
      }))
      .filter(g => g.children.length > 0);
  }, [navConfig, isPowerUser]);

  useEffect(() => {
    const activeGroup = navConfig.find(g => g.pages.includes(currentPage as any));
    if (activeGroup) {
      setOpenGroups(prev => ({ ...prev, [activeGroup.title]: true }));
    } else if (systemPages.includes(currentPage)) {
      setOpenGroups(prev => ({ ...prev, [t('settings')]: true }));
    }
  }, [currentPage, navConfig, t]);

  const toggleGroup = (title: string) => {
    setOpenGroups(prev => ({ ...prev, [title]: !prev[title] }));
  };
  
  const sidebarContent = (
      <nav className="p-2 flex flex-col h-full">
          <div className="flex-shrink-0 mb-4">
            <div className={`flex items-center h-12 ${collapsed ? 'justify-center' : 'justify-between'}`}>
                {!collapsed && (
                  <div className="flex items-center cursor-pointer" onClick={() => handleNavigate('dashboard')}>
                    <span className="font-bold text-lg whitespace-nowrap px-2 text-primary">{settings.pharmacyName}</span>
                  </div>
                )}
                <button 
                  onClick={() => setCollapsed(!collapsed)} 
                  className="hidden lg:block p-2 rounded-full text-text-secondary hover:bg-subtle hover:text-text-primary"
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2 10a.75.75 0 01.75-.75h12.59l-2.1-1.95a.75.75 0 111.02-1.1l3.5 3.25a.75.75 0 010 1.1l-3.5 3.25a.75.75 0 11-1.02-1.1l2.1-1.95H2.75A.75.75 0 012 10z" clipRule="evenodd" /></svg></Icon>
                </button>
            </div>
          </div>
                    
          <div className="flex-grow overflow-y-auto mt-4 pr-1 -mr-2.5 custom-scrollbar">
              <ul className="space-y-1">
                  <NavItem page="dashboard" label={t('dashboard')} icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>} {...commonProps} />
                  <NavItem page="sales_pos" label={t('pos')} icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c.51 0 .962-.328 1.093-.828l3.498-8.823c.12-.303-.08-.63-.38-.63H4.25" /></svg>} {...commonProps} />
                  
                  <div className="pt-2">
                      {!collapsed && <p className="text-xs font-semibold uppercase text-text-secondary px-2.5 mb-1 tracking-wider">Menu</p>}
                      {filteredNavGroups.map(group => (
                          <NavGroup 
                            key={group.id} 
                            title={t(group.title as any)} 
                            icon={navIcons[group.icon]} 
                            collapsed={collapsed} 
                            isOpen={!!openGroups[group.title]}
                            onToggle={() => toggleGroup(group.title)}
                            hasActiveChild={group.pages.includes(currentPage as any)}
                          >
                              {group.children.map(child => (
                                  <NavItem key={child.id} page={child.page} label={t(child.label as any)} {...commonProps} subItem />
                              ))}
                          </NavGroup>
                      ))}
                      {isDeveloper && (
                        <NavGroup 
                            title={t('developer_tools')}
                            icon={navIcons['developer']}
                            collapsed={collapsed} 
                            isOpen={!!openGroups[t('developer_tools')]}
                            onToggle={() => toggleGroup(t('developer_tools'))}
                            hasActiveChild={['system_roles', 'system_interface_editor', 'system_controls', 'system_theme_editor'].includes(currentPage)}
                        >
                            <NavItem page="system_controls" label="System Controls" {...commonProps} subItem />
                            <NavItem page="system_roles" label="Roles & Permissions" {...commonProps} subItem />
                            <NavItem page="system_interface_editor" label="Interface Editor" {...commonProps} subItem />
                            <NavItem page="system_theme_editor" label="Theme Editor" {...commonProps} subItem />
                        </NavGroup>
                      )}
                      {isPowerUser && (
                         <NavGroup 
                            title={t('settings')} 
                            icon={navIcons['settings']}
                            collapsed={collapsed} 
                            isOpen={!!openGroups[t('settings')]}
                            onToggle={() => toggleGroup(t('settings'))}
                            hasActiveChild={systemPages.includes(currentPage) && !(isDeveloper && ['system_roles', 'system_interface_editor', 'system_controls', 'system_theme_editor'].includes(currentPage))}
                        >
                            <NavItem page="system_general" label="General" {...commonProps} subItem />
                            <NavItem page="system_profile" label="My Profile" {...commonProps} subItem />
                            <NavItem page="system_user_management" label="Users" {...commonProps} subItem />
                            {!isDeveloper && <NavItem page="system_roles" label="Roles" {...commonProps} subItem />}
                            <NavItem page="system_payment_methods" label="Payment Methods" {...commonProps} subItem />
                            <NavItem page="system_print" label="Printing" {...commonProps} subItem />
                            <NavItem page="system_hardware" label="Hardware" {...commonProps} subItem />
                            <NavItem page="system_custom_fields" label="Custom Fields" {...commonProps} subItem />
                            <NavItem page="system_data" label="Data & Storage" {...commonProps} subItem />
                            <NavItem page="system_audit_log" label="Audit Log" {...commonProps} subItem />
                            <NavItem page="system_trash" label="Trash" {...commonProps} subItem />
                            <NavItem page="system_license" label="License" {...commonProps} subItem />
                            <NavItem page="system_security" label="Security" {...commonProps} subItem />
                        </NavGroup>
                      )}
                  </div>
              </ul>
          </div>
      </nav>
  );

  return (
    <>
      <div 
        className={`fixed inset-0 z-30 lg:hidden transition-opacity ${isMobileOpen ? 'bg-black/60 backdrop-blur-sm' : 'pointer-events-none opacity-0'}`}
        onClick={() => setIsMobileOpen(false)}
      ></div>
      <aside className={`fixed lg:relative lg:flex-shrink-0 top-0 left-0 h-full bg-card border-r border-border z-40 w-72 transition-all duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 ${collapsed ? 'lg:w-20' : 'lg:w-72'}`}>
        {user ? sidebarContent : null}
      </aside>
    </>
  );
};

export default Sidebar;